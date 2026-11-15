const API_URL = "http://127.0.0.1:3000/api";

const form = document.getElementById("forgotPasswordForm");
const message = document.getElementById("forgotPasswordMessage");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();

    message.textContent = "Sending reset link...";

    try {
        const response = await fetch(
            `${API_URL}/auth/forgot-password`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email })
            }
        );

        const data = await response.json();

        message.textContent = data.message;

    } catch (error) {
        console.error("Forgot password error:", error);

        message.textContent =
            "Unable to connect to the server. Please try again.";
    }
});