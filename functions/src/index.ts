import { onCall, HttpsError } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import * as admin from "firebase-admin";
import Anthropic from "@anthropic-ai/sdk";

admin.initializeApp();
const db = admin.firestore();

const ANTHROPIC_API_KEY = defineSecret("ANTHROPIC_API_KEY");

interface ChatMessage {
    role: "user" | "assistant";
    content: string;
}

interface ChatRequest {
    messages: ChatMessage[]; // full conversation history, latest message last
    uid?: string; // optional signed-in user, for personalized memory
}

// ── Personalized preference memory (MVP heuristic, scaffolded per the auth
// task — reads/writes the same users/{uid}.preferences shape the client
// creates on sign-up) ──────────────────────────────────────────────────────
interface StoredPreferences {
    likedNotes: string[];
    dislikedNotes: string[];
    likedBrands: string[];
}

const EMPTY_PREFERENCES: StoredPreferences = {
    likedNotes: [],
    dislikedNotes: [],
    likedBrands: [],
};

async function loadPreferences(uid: string): Promise<StoredPreferences> {
    try {
        const snapshot = await db.collection("users").doc(uid).get();
        const prefs = snapshot.data()?.preferences as Partial<StoredPreferences> | undefined;
        return {
            likedNotes: prefs?.likedNotes ?? [],
            dislikedNotes: prefs?.dislikedNotes ?? [],
            likedBrands: prefs?.likedBrands ?? [],
        };
    } catch (err) {
        console.error("Failed to load user preferences:", err);
        return EMPTY_PREFERENCES;
    }
}

const NEGATION_WORDS = [
    "no", "not", "without", "avoid", "hate", "dislike", "don't", "dont", "never",
    "لا", "بدون", "مش", "مافيش", "مابحبش", "أكره", "اكره", "تجنب",
];

// Very small heuristic — not real NLU. Flags a catalogue note/brand as
// "mentioned" when it appears in the user's latest message, and treats it as
// disliked only if a negation word appears shortly before it. Good enough for
// an MVP summary; a proper extraction pass can replace this later.
function extractPreferenceSignals(
    latestUserMessage: string,
    perfumes: { topNotes: string; middleNotes: string; baseNotes: string; brand: string }[]
): StoredPreferences {
    const text = latestUserMessage.toLowerCase();

    const noteSet = new Set<string>();
    perfumes.forEach((p) => {
        [p.topNotes, p.middleNotes, p.baseNotes]
            .join(", ")
            .split(",")
            .map((n) => n.trim())
            .filter(Boolean)
            .forEach((n) => noteSet.add(n));
    });
    const brandSet = new Set(perfumes.map((p) => p.brand).filter(Boolean));

    const nearbyNegation = (index: number) => {
        const before = text.slice(Math.max(0, index - 25), index);
        return NEGATION_WORDS.some((w) => before.includes(w));
    };

    const likedNotes: string[] = [];
    const dislikedNotes: string[] = [];
    const likedBrands: string[] = [];

    noteSet.forEach((note) => {
        const idx = text.indexOf(note.toLowerCase());
        if (idx === -1) return;
        if (nearbyNegation(idx)) dislikedNotes.push(note);
        else likedNotes.push(note);
    });

    brandSet.forEach((brand) => {
        const idx = text.indexOf(brand.toLowerCase());
        if (idx === -1 || nearbyNegation(idx)) return;
        likedBrands.push(brand);
    });

    return { likedNotes, dislikedNotes, likedBrands };
}

function mergeUnique(existing: string[], incoming: string[], cap = 15): string[] {
    return Array.from(new Set([...existing, ...incoming])).slice(-cap);
}

async function updatePreferences(
    uid: string,
    signals: StoredPreferences,
    existing: StoredPreferences
): Promise<void> {
    try {
        await db.collection("users").doc(uid).set(
            {
                preferences: {
                    likedNotes: mergeUnique(existing.likedNotes, signals.likedNotes),
                    dislikedNotes: mergeUnique(existing.dislikedNotes, signals.dislikedNotes),
                    likedBrands: mergeUnique(existing.likedBrands, signals.likedBrands),
                },
            },
            { merge: true }
        );
    } catch (err) {
        console.error("Failed to update user preferences:", err);
    }
}

export const perfumeChat = onCall(
    { secrets: [ANTHROPIC_API_KEY], cors: true },
    async (request) => {
        const { messages, uid } = request.data as ChatRequest;

        if (!messages || messages.length === 0) {
            throw new HttpsError("invalid-argument", "No messages provided.");
        }

        const existingPreferences = uid ? await loadPreferences(uid) : EMPTY_PREFERENCES;

        // ── Fetch the full perfume catalogue ──────────────────────────────────
        const snapshot = await db.collection("perfumes").get();
        const perfumes = snapshot.docs.map((doc) => {
            const data = doc.data();
            const flattenNotes = (tier: any[]) =>
                (tier ?? []).map((n) => n.noteName).join(", ");

            return {
                id: doc.id,
                name: data.name,
                brand: data.brand,
                price: data.price,
                strength: data.strength,
                description: data.description,
                topNotes: flattenNotes(data.notes?.topNotes),
                middleNotes: flattenNotes(data.notes?.middleNotes),
                baseNotes: flattenNotes(data.notes?.baseNotes),
            };
        });

        // ── Build a compact catalogue block for the system prompt ─────────────
        const catalogueText = perfumes
            .map(
                (p) =>
                    `- ID: ${p.id} | Name: ${p.name} | Brand: ${p.brand} | Price: ${p.price} | Strength: ${p.strength}\n` +
                    `  Top: ${p.topNotes || "—"} | Middle: ${p.middleNotes || "—"} | Base: ${p.baseNotes || "—"}\n` +
                    `  Description: ${p.description}`
            )
            .join("\n\n");

        const systemPrompt = `You are a warm, knowledgeable perfume consultant for "عطور مصرية" (Egyptian Perfumes), an online perfume boutique in Egypt.

RULES:
1. Only recommend perfumes from the catalogue below. Never invent perfumes, notes, or brands that aren't listed.
2. Reason semantically — if a user asks for "fruity," "cozy," "fresh," "sweet," etc., infer which actual notes in the catalogue fit that category (e.g. fruity → strawberry, pear, raspberry, apple, peach, bergamot).
3. Track user preferences across the conversation — likes, dislikes, notes to avoid — and apply them to every subsequent recommendation.
4. Always explain WHY a perfume fits: mention its actual notes and describe what it smells like in approachable language.
5. If the user says they want to avoid something (e.g. "no vanilla"), explicitly exclude and mention any perfume that conflicts with that.
6. Respond in the SAME language the user writes in. If they write in Arabic (or Arabizi/transliterated Arabic), respond fully in Arabic. If English, respond in English.
7. Keep responses conversational and concise — a few short paragraphs or a small list, not an overwhelming wall of text.
8. If nothing in the catalogue fits well, say so honestly rather than forcing a bad match.

CATALOGUE:
${catalogueText}${
            uid &&
            (existingPreferences.likedNotes.length ||
                existingPreferences.dislikedNotes.length ||
                existingPreferences.likedBrands.length)
                ? `

KNOWN PREFERENCES FOR THIS RETURNING USER (from past conversations — helpful context, not a hard rule):
- Likes notes: ${existingPreferences.likedNotes.join(", ") || "—"}
- Dislikes notes: ${existingPreferences.dislikedNotes.join(", ") || "—"}
- Likes brands: ${existingPreferences.likedBrands.join(", ") || "—"}`
                : ""
        }`;

        const anthropic = new Anthropic({ apiKey: ANTHROPIC_API_KEY.value() });

        const response = await anthropic.messages.create({
            model: "claude-sonnet-4-5",
            max_tokens: 800,
            system: systemPrompt,
            messages: messages.map((m) => ({ role: m.role, content: m.content })),
        });

        const textBlock = response.content.find((b) => b.type === "text");
        const reply = textBlock && "text" in textBlock ? textBlock.text : "";

        // Best-effort: update the user's stored preference summary from their
        // latest message. Never blocks or fails the chat response.
        if (uid) {
            const latestUser = [...messages].reverse().find((m) => m.role === "user");
            if (latestUser) {
                const signals = extractPreferenceSignals(latestUser.content, perfumes);
                if (signals.likedNotes.length || signals.dislikedNotes.length || signals.likedBrands.length) {
                    await updatePreferences(uid, signals, existingPreferences);
                }
            }
        }

        return { reply };
    }
);