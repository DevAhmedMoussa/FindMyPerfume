import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase/config";

export interface Note {
  noteName: string;
  noteUrl?: string;
}

export interface Perfume {
  id: string;
  name: string;
  brand: string;
  brandUrl?: string;
  description: string;
  notes: {
    topNotes: Note[];
    middleNotes: Note[];
    baseNotes: Note[];
  };
  price: string;
  strength: "Light" | "Medium" | "Strong";
  imageUrl?: string;
  matchScore?: number;
}

export interface Brand {
  brand: string;
  brandUrl: string;
}

export type Strength = Perfume['strength'];

// ─── Price parsing ──────────────────────────────────────────────────────────
// Pulls the numeric value out of a price string regardless of formatting —
// "450 EGP", "6,760 EGP", "21500 EGP", "1.5 EGP" all parse correctly. Falls
// back to 0 for anything with no parseable number, rather than throwing.
export function parsePriceValue(price: string): number {
  const match = price.replace(/,/g, '').match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}

// ─── Unique brands across the whole catalogue ────────────────────────────────
export function getUniqueBrands(perfumes: Perfume[]): Brand[] {
  const map = new Map<string, string>();
  perfumes.forEach((p) => {
    if (p.brand && !map.has(p.brand)) {
      map.set(p.brand, p.brandUrl ?? "");
    }
  });
  return Array.from(map.entries())
    .map(([brand, brandUrl]) => ({ brand, brandUrl }))
    .sort((a, b) => a.brand.localeCompare(b.brand));
}

// ─── Helper: flatten all note tiers into a single array of names ────────────
export function getAllNoteNames(perfume: Perfume): string[] {
  const { topNotes = [], middleNotes = [], baseNotes = [] } = perfume.notes;
  return [...topNotes, ...middleNotes, ...baseNotes].map((n) => n.noteName);
}

// ─── Helper: flatten all note tiers into full Note objects (name + image) ───
export function getAllNotes(perfume: Perfume): Note[] {
  const { topNotes = [], middleNotes = [], baseNotes = [] } = perfume.notes;
  return [...topNotes, ...middleNotes, ...baseNotes];
}

// ─── All unique note names across the whole catalogue (for autocomplete) ────
export function getAllUniqueNoteNames(perfumes: Perfume[]): string[] {
  const nameSet = new Set<string>();
  perfumes.forEach((p) => {
    getAllNoteNames(p).forEach((name) => nameSet.add(name));
  });
  return Array.from(nameSet).sort((a, b) => a.localeCompare(b));
}

// ─── Most-used note names across the catalogue, most common first ───────────
export function getPopularNoteNames(perfumes: Perfume[], limit = 6): string[] {
  const counts = new Map<string, number>();
  perfumes.forEach((p) => {
    getAllNoteNames(p).forEach((name) => counts.set(name, (counts.get(name) || 0) + 1));
  });
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([name]) => name);
}

// ─── Scoring ──────────────────────────────────────────────────────────────
export function calculateMatchScore(
  selectedNotes: string[],
  perfumeNotes: { topNotes: Note[]; middleNotes: Note[]; baseNotes: Note[] }
): number {
  if (selectedNotes.length === 0) return 0;

  const allNames = [
    ...(perfumeNotes.topNotes ?? []),
    ...(perfumeNotes.middleNotes ?? []),
    ...(perfumeNotes.baseNotes ?? []),
  ].map((n) => n.noteName);

  const matches = selectedNotes.filter((note) =>
    allNames.some((pNote) => pNote.toLowerCase().includes(note.toLowerCase()))
  );
  return Math.round((matches.length / selectedNotes.length) * 100);
}

export function getRecommendedPerfumes(
  perfumes: Perfume[],
  selectedNotes: string[]
): Perfume[] {
  if (selectedNotes.length === 0) return [];
  return perfumes
    .map((p) => ({
      ...p,
      matchScore: calculateMatchScore(selectedNotes, p.notes),
    }))
    .filter((p) => (p.matchScore ?? 0) > 0)
    .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
}

// ─── Text search (name / brand) ──────────────────────────────────────────
// Case-insensitive, partial match against name OR brand.
export function searchPerfumesByText(perfumes: Perfume[], searchTerm: string): Perfume[] {
  const term = searchTerm.trim().toLowerCase();
  if (!term) return [];
  return perfumes.filter(
    (p) => p.name.toLowerCase().includes(term) || p.brand.toLowerCase().includes(term)
  );
}

// ─── Firestore fetch ────────────────────────────────────────────────────────
// In-memory, session-lifetime cache. The catalogue is small and only ever
// changes via the admin SDK/console, but several independent parts of the
// app (home page, the search modal, "similar perfumes" on the detail page)
// each used to fire their own full-collection read for the same data. That's
// harmless at low traffic but scales read volume — and Firestore cost —
// linearly with every user regardless of how often the catalogue actually
// changes. Sharing one cache here means the whole app reads it once per
// session; a hard reload naturally clears it since that's a fresh session.
let perfumesCache: Perfume[] | null = null;
let perfumesCachePromise: Promise<Perfume[]> | null = null;

function mapPerfumeDoc(id: string, data: any): Perfume {
  return {
    id,
    name: data.name,
    brand: data.brand,
    brandUrl: data.brandUrl ?? "",
    description: data.description,
    notes: {
      topNotes: data.notes?.topNotes ?? [],
      middleNotes: data.notes?.middleNotes ?? [],
      baseNotes: data.notes?.baseNotes ?? [],
    },
    price: data.price,
    strength: data.strength,
    imageUrl: data.imageUrl ?? "",
  } as Perfume;
}

export async function fetchPerfumes(): Promise<Perfume[]> {
  if (perfumesCache) return perfumesCache;
  if (perfumesCachePromise) return perfumesCachePromise;

  perfumesCachePromise = getDocs(collection(db, "perfumes"))
    .then((snapshot) => {
      const perfumes = snapshot.docs.map((d) => mapPerfumeDoc(d.id, d.data()));
      perfumesCache = perfumes;
      return perfumes;
    })
    .finally(() => {
      // Only the in-flight promise is cleared — on success perfumesCache is
      // already set (and stays set); on failure this just allows a retry
      // on the next call instead of caching the failure forever.
      perfumesCachePromise = null;
    });

  return perfumesCachePromise;
}

// ─── Fetch a single perfume by its Firestore document ID ────────────────────
export async function fetchPerfumeById(id: string): Promise<Perfume | null> {
  // Skip the network round-trip entirely if the full catalogue is already
  // cached (e.g. the user arrived here from a card on a page that already
  // loaded it) and it happens to contain this perfume.
  if (perfumesCache) {
    const cached = perfumesCache.find((p) => p.id === id);
    if (cached) return cached;
  }

  const ref = doc(db, "perfumes", id);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) return null;

  return mapPerfumeDoc(snapshot.id, snapshot.data());
}
