import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Firebase project configuration (Firestore is connected).
// Find this in Firebase Console → Project Settings → General → Your Apps

const firebaseConfig = {
  apiKey: "AIzaSyAxVfsRBGNJsCupgSsGMG7T4zGdbJHtxdc",
  authDomain: "capy-beautiful.firebaseapp.com",
  projectId: "capy-beautiful",
  storageBucket: "capy-beautiful.firebasestorage.app",
  messagingSenderId: "348658928163",
  appId: "1:348658928163:web:81546c95640211af003f96",
  measurementId: "G-YHL7ZBF06W"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and export it
export const db = getFirestore(app);