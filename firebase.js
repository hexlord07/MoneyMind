
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getFirestore, doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyD40zEO1H-Ow6plvzXa9-7xjY_9y6hKnPs",
    authDomain: "moneymind-b3490.firebaseapp.com",
    projectId: "moneymind-b3490",
    storageBucket: "moneymind-b3490.firebasestorage.app",
    messagingSenderId: "84890130617",
    appId: "1:84890130617:web:827b7257130f991b182368",
    measurementId: "G-YV0M2E5SHZ"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
export { app, auth, db };

const provider = new GoogleAuthProvider();

async function saveUserLogin(user, method) {
    await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: user.displayName || user.email.split("@")[0],
        email: user.email,
        lastLoginAt: serverTimestamp(),
        loginMethod: method
    }, { merge: true });
}

// GOOGLE LOGIN
async function googleLogin() {
    try {
        const result = await signInWithPopup(auth, provider);
        await saveUserLogin(result.user, "Google");

        alert("Welcome " + result.user.displayName);

        window.location.href = "index.html";

    } catch (error) {
        console.error(error);
        alert("Login Error: " + error.message);
    }
}

// EMAIL LOGIN
async function login(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    let stage = "Firebase Authentication";

    try {
        const result = await signInWithEmailAndPassword(auth, email, password);

        stage = "Firestore user profile save";
        await saveUserLogin(result.user, "Email");

        window.location.href = "index.html";

    } catch (error) {
        console.error("Login Debug:", stage, error.code, error.message);

        alert(
            "Stage: " + stage +
            "\nError Code: " + (error.code || "Unknown") +
            "\nMessage: " + error.message
        );
    }
}

// GOOGLE BUTTON CLICK
const googleButton = document.getElementById("googleLoginBtn");

if (googleButton) {
    googleButton.addEventListener("click", googleLogin);
}


// REAL FIREBASE REGISTRATION
async function register(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
        const result = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        await setDoc(doc(db, "users", result.user.uid), {
            uid: result.user.uid,
            name: name,
            email: result.user.email,
            createdAt: serverTimestamp()
        });

        alert("Account created successfully!");
        window.location.href = "index.html";

    } catch (error) {
        console.error("Registration error:", error);
        alert("Registration failed: " + error.message);
    }
}
window.login = login;
window.register = register;






