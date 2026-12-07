
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDmLIN8_Z1LRQdlrYlxEfzDo_gxqiWUa-Y",
    authDomain: "bikaner-e-bus-seva.firebaseapp.com",
    projectId: "bikaner-e-bus-seva",
    storageBucket: "bikaner-e-bus-seva.firebasestorage.app",
    messagingSenderId: "1058230774165",
    appId: "1:1058230774165:web:c78fc603636d000cfbee9c",
    measurementId: "G-CVX0Q248CL"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Export Firebase authentication functions
export {
    app,
    auth,
    googleProvider,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail
};
