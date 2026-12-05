import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const firebaseConfig = {
    // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  apiKey: "AIzaSyAtoF0LGraWB8Q4VJNHnDmtMe3s1S6LtpE",
  authDomain: "bloodconnect-89917.firebaseapp.com",
  projectId: "bloodconnect-89917",
  storageBucket: "bloodconnect-89917.firebasestorage.app",
  messagingSenderId: "747518093716",
  appId: "1:747518093716:web:a1c05003c63dd9d48f8781",
  measurementId: "G-3XCQ67BY38"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);