# عطور مصرية — Egyptian Perfumes Hub

React + Vite + Tailwind v4 + shadcn/ui + Firebase Firestore

---

## Quick Start

```bash
# Install dependencies (includes Firebase)
pnpm install
# or: npm install

# Start dev server
pnpm dev
# or: npm run dev
```

---

## Firebase Setup (required)

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a project → Add a **Web App**
3. Copy your config into **`src/firebase/config.ts`**
4. In Firestore → **Rules**, allow reads/writes during development:
   ```
   allow read, write: if true;
   ```

---

## Seed the Database (run once)

When you first open the app with an empty Firestore, a **"Seed Database"** button will appear.
Click it once — it adds all 12 perfumes. Then refresh; the button disappears automatically.

---

## Adding Perfumes

Add documents to the `perfumes` collection in Firestore. Each document needs:

| Field | Type | Example |
|---|---|---|
| `name` | string | "Desert Rose" |
| `brand` | string | "Nile Fragrances" |
| `description` | string | "A luxurious blend…" |
| `notes` | array of strings | ["Rose", "Amber", "Musk"] |
| `price` | string | "450 EGP" |
| `strength` | string | "Light" / "Medium" / "Strong" |

---

## How Matching Works

- All perfumes are fetched once from Firestore on load
- Score = `(matched notes ÷ total selected notes) × 100`
- Sorted descending — 100% matches appear first
- Zero-match perfumes are hidden
