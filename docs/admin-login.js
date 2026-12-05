
import { adminLogin } from "./firebase-auth.js";

const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");
const loginButton = document.getElementById("loginButton");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    message.textContent = "Checking credentials...";
    loginButton.disabled = true;

    try {
        await adminLogin(email, password);

        message.style.color = "green";
        message.textContent = "Login successful! Redirecting...";

        window.location.href = "admin.html";

    } catch (error) {
        message.style.color = "#d12f40";

        if (
            error.code === "auth/invalid-credential" ||
            error.code === "auth/user-not-found" ||
            error.code === "auth/wrong-password"
        ) {
            message.textContent = "Invalid email or password.";
        } else {
            message.textContent = error.message;
        }
    } finally {
        loginButton.disabled = false;
    }
});
