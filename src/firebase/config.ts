// src/firebase/config.ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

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
