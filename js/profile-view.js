
const API_URL = "http://127.0.0.1:3000/api";

document.addEventListener("DOMContentLoaded", () => {
    loadProfile();
    setupLogout();
});

// Fetch logged-in student's profile
async function loadProfile() {
    try {
        const response = await fetch(`${API_URL}/profile`, {
            method: "GET",
            credentials: "include"
        });

        if (response.status === 401) {
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load profile.");
        }

        const result = await response.json();

        // Support either a direct profile object or { profile: {...} }
        const profile = result.profile || result;

        displayProfile(profile);

    } catch (error) {
        console.error("Profile loading error:", error);

        document.getElementById("profileMessage").textContent =
            "Unable to load your profile. Please try again.";
    }
}

// Display profile information
function displayProfile(profile) {

    const fullName = profile.full_name || "Not provided";
    const email = profile.email || "Not provided";
    const college = profile.college || "Not provided";
    const course = profile.course || "Not provided";
    const currency = profile.currency || "INR";

    document.getElementById("overviewName").textContent = fullName;
    document.getElementById("overviewEmail").textContent = email;

    document.getElementById("viewFullName").textContent = fullName;
    document.getElementById("viewEmail").textContent = email;
    document.getElementById("viewCollege").textContent = college;
    document.getElementById("viewCourse").textContent = course;
    document.getElementById("viewCurrency").textContent = currency;

    document.getElementById("viewBudgetReminder").textContent =
        profile.budget_reminder ? "Enabled" : "Disabled";

    document.getElementById("viewSavingsReminder").textContent =
        profile.savings_reminder ? "Enabled" : "Disabled";

    // Generate initials for avatars
    const initials = fullName === "Not provided"
        ? "CS"
        : fullName
            .trim()
            .split(/\s+/)
            .map(word => word[0])
            .join("")
            .substring(0, 2)
            .toUpperCase();

    document.getElementById("profileAvatar").textContent = initials;
    document.getElementById("sidebarAvatar").textContent = initials;
    document.getElementById("sidebarName").textContent = fullName;
    document.getElementById("sidebarEmail").textContent = email;
}

function setupLogout() {
    const logoutButton = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    // Open confirmation popup
    logoutButton.addEventListener("click", (event) => {
        event.preventDefault();
        logoutModal.classList.add("show");
    });

    // Cancel logout
    cancelLogout.addEventListener("click", () => {
        logoutModal.classList.remove("show");
    });

    // Confirm logout
    confirmLogout.addEventListener("click", async () => {
        try {
            confirmLogout.disabled = true;

            const response = await fetch(`${API_URL}/auth/logout`, {
                method: "POST",
                credentials: "include"
            });

            if (!response.ok) {
                throw new Error("Logout failed.");
            }

            window.location.href = "login.html";

        } catch (error) {
            console.error("Logout error:", error);
            alert("Unable to log out. Please try again.");
            confirmLogout.disabled = false;
        }
    });

    // Close popup when clicking outside
    logoutModal.addEventListener("click", (event) => {
        if (event.target === logoutModal) {
            logoutModal.classList.remove("show");
        }
    });
}