import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import { auth } from "./firebase-config.js";

// Admin login
export async function adminLogin(email, password) {
    return await signInWithEmailAndPassword(auth, email, password);
}

// Admin logout
export async function adminLogout() {
    return await signOut(auth);
}

// Check login status
export function checkLogin(callback) {
    onAuthStateChanged(auth, callback);
}