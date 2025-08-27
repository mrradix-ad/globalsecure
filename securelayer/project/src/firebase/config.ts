// Firebase configuration
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

export const firebaseConfig = {
  apiKey: "AIzaSyA4jBJr68J50qUekdzbZaNUuZlM7rAg1Cw",
  authDomain: "layerx-90321.firebaseapp.com",
  projectId: "layerx-90321",
  storageBucket: "layerx-90321.firebasestorage.app",
  messagingSenderId: "845954574027",
  appId: "1:845954574027:web:34cd53fecaa64615569d4e",
  measurementId: "G-G1B2X57VJ8"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);