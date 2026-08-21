// src/firebase/config.ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, setPersistence, browserLocalPersistence } from "firebase/auth";

// 🔧 Replace these with your actual Firebase project credentials
// Firebase Console → Your Project → Project Settings → Your Apps → Web App → Config
const firebaseConfig = {
  apiKey: "AIzaSyDNPBQ4diPBXjw8X7xF1PkhLXkJIaaBaqU",
  authDomain: "fragranticaeg.firebaseapp.com",
  projectId: "fragranticaeg",
  storageBucket: "fragranticaeg.firebasestorage.app",
  messagingSenderId: "135560942050",
  appId: "1:135560942050:web:5fd131ae3bddca1470e9bb",
  measurementId: "G-QMZGPF23TZ"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const auth = getAuth(app);
// browserLocalPersistence is already Firebase's default on web, but set it
// explicitly so the session survives reloads/browser restarts regardless of
// SDK defaults changing in the future.
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.error("Failed to set Firebase Auth persistence:", err);
});
