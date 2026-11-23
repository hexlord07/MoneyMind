
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    signInWithEmailAndPassword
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

const provider = new GoogleAuthProvider();

// GOOGLE LOGIN
async function googleLogin() {
    try {
        const result = await signInWithPopup(auth, provider);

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

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        await signInWithEmailAndPassword(auth, email, password);
        window.location.href = "index.html";

    } catch (error) {
        alert(error.message);
    }
}

// GOOGLE BUTTON CLICK
document.getElementById("googleLoginBtn")
    .addEventListener("click", googleLogin);

window.login = login;
