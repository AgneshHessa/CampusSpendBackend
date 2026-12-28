
// ==========================================
// CampusSpend - Authentication
// Frontend demonstration only
// ==========================================


// 1. SHOW / HIDE PASSWORD
document.querySelectorAll("[data-toggle-password], #togglePassword")
    .forEach(function (button) {

        button.addEventListener("click", function () {

            const inputId = button.dataset.togglePassword || "password";
            const passwordInput = document.getElementById(inputId);

            if (!passwordInput) return;

            const isPassword = passwordInput.type === "password";

            passwordInput.type = isPassword ? "text" : "password";

            button.setAttribute("aria-pressed", String(isPassword));
            button.setAttribute(
                "aria-label",
                isPassword ? "Hide password" : "Show password"
            );
        });
    });


// 2. DISPLAY FORM MESSAGES
function showMessage(element, message, type) {

    if (!element) return;

    element.textContent = message;

    element.style.color =
        type === "success" ? "#15803d" : "#dc2626";
}



// 3. LOGIN FORM - CONNECTED TO BACKEND
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const message = document.getElementById("loginMessage");

        if (!email || !password) {
            showMessage(message, "Please enter your email and password.", "error");
            return;
        }

        try {
            const response = await fetch("https://campusspend-backend-j6dv.onrender.com/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                showMessage(message, data.message || "Login failed.", "error");
                return;
            }

            showMessage(message, "Login successful! Opening dashboard...", "success");

            setTimeout(function () {
                window.location.href = "dashboard.html";
            }, 800);

        } catch (error) {
            console.error("Login error:", error);
            showMessage(message, "Cannot connect to the server. Please try again.", "error");
        }
    });
}


// 4. REGISTRATION FORM - CONNECTED TO BACKEND
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const college = document.getElementById("college").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const terms = document.getElementById("terms");
        const message = document.getElementById("registerMessage");

        if (!name || !email || !college || !password || !confirmPassword) {
            showMessage(message, "Please complete all required fields.", "error");
            return;
        }

        // Backend requires at least 12 characters.
        if (password.length < 12) {
            showMessage(message, "Password must contain at least 12 characters.", "error");
            return;
        }

        if (password !== confirmPassword) {
            showMessage(message, "Passwords do not match.", "error");
            return;
        }

        if (!terms.checked) {
            showMessage(message, "Please agree to the Terms and Privacy Policy.", "error");
            return;
        }

        try {
            const response = await fetch("https://campusspend-backend-j6dv.onrender.com/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    full_name: name,
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                showMessage(message, data.message || "Registration failed.", "error");
                return;
            }

            showMessage(message, "Account created successfully! Redirecting to login...", "success");

            registerForm.reset();

            setTimeout(function () {
                window.location.href = "login.html";
            }, 1200);

        } catch (error) {
            console.error("Registration error:", error);
            showMessage(message, "Cannot connect to the server. Please try again.", "error");
        }
    });
}

