const API_URL = "https://campusspend-backend-j6dv.onrender.com/api";

const form = document.getElementById("resetPasswordForm");
const message = document.getElementById("resetPasswordMessage");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    // Check whether passwords match
    if (newPassword !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        return;
    }

    // Check password length
    if (newPassword.length < 12 || newPassword.length > 128) {
        message.textContent =
            "Password must be between 12 and 128 characters.";
        return;
    }

    // Get reset token from the email link
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (!token) {
        message.textContent =
            "Reset token is missing. Please request a new reset link.";
        return;
    }

    message.textContent = "Resetting your password...";

    try {
        const response = await fetch(
            `${API_URL}/auth/reset-password`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    token: token,
                    newPassword: newPassword
                })
            }
        );

        const data = await response.json();

        message.textContent = data.message;

        if (response.ok) {
            form.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 2500);
        }

    } catch (error) {
        console.error("Reset password error:", error);

        message.textContent =
            "Unable to connect to the server. Please try again.";
    }
});