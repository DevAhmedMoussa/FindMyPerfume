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
}

export const perfumeChat = onCall(
    { secrets: [ANTHROPIC_API_KEY], cors: true },
    async (request) => {
        const { messages } = request.data as ChatRequest;

        if (!messages || messages.length === 0) {
            throw new HttpsError("invalid-argument", "No messages provided.");
        }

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
${catalogueText}`;

        const anthropic = new Anthropic({ apiKey: ANTHROPIC_API_KEY.value() });

        const response = await anthropic.messages.create({
            model: "claude-sonnet-4-5",
            max_tokens: 800,
            system: systemPrompt,
            messages: messages.map((m) => ({ role: m.role, content: m.content })),
        });

        const textBlock = response.content.find((b) => b.type === "text");
        const reply = textBlock && "text" in textBlock ? textBlock.text : "";

        return { reply };
    }
);