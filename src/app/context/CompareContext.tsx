import { createContext, useContext } from 'react';
import type { Perfume } from '../data/perfumes';

export const MAX_COMPARE = 3;

export interface CompareContextValue {
  compareList: Perfume[];
  isInCompare: (id: string) => boolean;
  // Returns false when the perfume isn't already selected and the list is
  // already at MAX_COMPARE — lets callers show a "max reached" message.
  toggleCompare: (perfume: Perfume) => boolean;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;
  isFull: boolean;
}

// The context object lives here, but the actual `useState` backing it is
// declared in App.tsx alongside the other shared state (selectedNotes,
// allPerfumes) per this feature's requirements — this file just avoids
// prop-drilling that state through every page that renders
// PerfumeRecommendation (Home, BrandDetail, Wishlist).
export const CompareContext = createContext<CompareContextValue | null>(null);

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompare must be used within the CompareContext provider set up in App.tsx');
  }
  return ctx;
}
