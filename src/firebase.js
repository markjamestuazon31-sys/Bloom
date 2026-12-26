// ============================================================
// FIREBASE CONFIGURATION - Bloom & Petal POS
// ============================================================

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyCQIgScOQpuvpFGvBlVlem78_ck19J54TY",
  authDomain: "bloom-petal-pos.firebaseapp.com",
  databaseURL: "https://bloom-petal-pos-default-rtdb.firebaseio.com",
  projectId: "bloom-petal-pos",
  storageBucket: "bloom-petal-pos.firebasestorage.app",
  messagingSenderId: "1035407057594",
  appId: "1:1035407057594:web:14a599d5a5b17ef0459883",
  measurementId: "G-TK4M6F1TKJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Services we use
export const auth = getAuth(app);
export const db = getDatabase(app);

export default app;
