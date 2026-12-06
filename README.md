# عطور مصرية — Atour Misriya

A perfume discovery platform for the Egyptian market, built around a simple idea: search by what a fragrance actually smells like, not just its brand name.

## What it does

- **Note-based search** — select or type fragrance notes (rose, oud, amber, etc.) and the catalogue is ranked live by how closely each perfume matches, not just filtered yes/no.
- **AI perfume assistant** — a chat feature that reasons over the real catalogue to handle fuzzy requests like "something fruity but not too sweet," explaining *why* each recommendation fits.
- **Brand browsing** — explore perfumes grouped by brand, each with its own logo and dedicated page.
- **Bilingual, full RTL support** — the entire UI, including the AI assistant, works in both English and Arabic.
- **Accounts** — sign in with Google or email, laying the groundwork for saved wishlists across devices.
- **Perfume comparison** — select multiple perfumes and compare their notes, price, and strength side by side.

## Tech stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router
- **Backend:** Firebase (Firestore, Authentication, Cloud Functions)
- **AI:** Anthropic Claude API, called server-side via a Cloud Function

## Data model

Each perfume is a Firestore document with notes structured by fragrance pyramid tier (top/middle/base), brand info, price, and strength. Note-matching and scoring happen client-side, and the AI assistant is given the full catalogue as context so it can reason semantically rather than doing simple keyword matching.

## Website Link

https://findmyperfume-4.onrender.com


## Status

Actively in development — reviews, sort/filter, and additional features are in progress.

---

*Some perfumes listed are well-known international brands, included for demo purposes to test search and matching functionality.*
