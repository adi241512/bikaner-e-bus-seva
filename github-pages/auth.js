
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail,
    updateProfile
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

// HTML elements
const modal = document.getElementById("authModal");
const openBtn = document.getElementById("authOpenBtn");
const closeBtn = document.getElementById("authCloseBtn");
const title = document.getElementById("authTitle");
const subtitle = document.getElementById("authSubtitle");
const googleBtn = document.getElementById("googleLoginBtn");
const form = document.getElementById("authForm");
const nameInput = document.getElementById("authName");
const emailInput = document.getElementById("authEmail");
const passwordInput = document.getElementById("authPassword");
const submitBtn = document.getElementById("authSubmitBtn");
const forgotBtn = document.getElementById("forgotPasswordBtn");
const switchBtn = document.getElementById("authSwitchBtn");
const switchLabel = document.getElementById("authSwitchLabel");
const message = document.getElementById("authMessage");

let isSignup = false;

function showMessage(text, error = false) {
    message.textContent = text;
    message.style.color = error ? "#dc2626" : "#15803d";
}

function openModal() {
    modal.hidden = false;
    showMessage("");
}

function closeModal() {
    modal.hidden = true;
    form.reset();
    showMessage("");
}

function updateMode() {
    title.textContent = isSignup ? "Create Your Account" : "Welcome to Bikaner E-Bus Seva";
    subtitle.textContent = isSignup
        ? "Register to access your account"
        : "Sign in to access your account";
        switchLabel.textContent = isSignup
    ? "Already have an account?"
    : "Don't have an account?";

    nameInput.hidden = !isSignup;
    nameInput.required = isSignup;

    submitBtn.textContent = isSignup ? "Create Account" : "Login";
    switchBtn.textContent = isSignup ? "Login" : "Sign Up";

    forgotBtn.hidden = isSignup;
    showMessage("");
}

// Open and close popup
openBtn?.addEventListener("click", openModal);
closeBtn?.addEventListener("click", closeModal);

modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
});

// Switch between login and signup
switchBtn?.addEventListener("click", () => {
    isSignup = !isSignup;
    updateMode();
});

// Email and password authentication
form?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    submitBtn.disabled = true;
    showMessage("Please wait...");

    try {
        if (isSignup) {
            const name = nameInput.value.trim();

            const result = await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            await updateProfile(result.user, {
                displayName: name
            });

            showMessage("Account created successfully!");
        } else {
            await signInWithEmailAndPassword(auth, email, password);
            showMessage("Login successful!");
        }

        setTimeout(closeModal, 1200);

    } catch (error) {
        showMessage(error.message, true);
    } finally {
        submitBtn.disabled = false;
    }
});

// Google sign-in
googleBtn?.addEventListener("click", async () => {
    try {
        showMessage("Connecting to Google...");
        await signInWithPopup(auth, googleProvider);
        showMessage("Google login successful!");
        setTimeout(closeModal, 1200);

    } catch (error) {
        showMessage(error.message, true);
    }
});

// Forgot password
forgotBtn?.addEventListener("click", async () => {
    const email = emailInput.value.trim();

    if (!email) {
        showMessage("Please enter your email address first.", true);
        return;
    }

    try {
        await sendPasswordResetEmail(auth, email);
        showMessage("Password reset email sent. Check your inbox!");

    } catch (error) {
        showMessage(error.message, true);
    }
});

// Login / logout button state
onAuthStateChanged(auth, (user) => {
    if (!openBtn) return;

    if (user) {
        openBtn.textContent = "Logout";
        openBtn.onclick = async () => {
            await signOut(auth);
        };
    } else {
        openBtn.textContent = "Login / Sign Up";
        openBtn.onclick = openModal;
    }
});

updateMode();
