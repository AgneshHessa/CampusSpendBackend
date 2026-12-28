
// CampusSpend Profile Settings - PostgreSQL Connected

const API_URL = "https://campusspend-backend-j6dv.onrender.com/api";

const profileForm = document.getElementById("profileForm");
const preferencesForm = document.getElementById("preferencesForm");
const profileMessage = document.getElementById("profileMessage");

let currentProfile = {};

// API request helper
async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

// Display messages
function showMessage(message, isError = false) {
    profileMessage.textContent = message;
    profileMessage.classList.toggle("error", isError);
}

// Generate initials
function getInitials(name) {
    const parts = String(name || "CampusSpend")
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    return parts.slice(0, 2)
        .map(part => part.charAt(0).toUpperCase())
        .join("") || "CS";
}

// Update overview and sidebar
function updateProfileDisplay(profile) {
    const name = profile.full_name || "Student Account";
    const email = profile.email || "No email available";
    const initials = getInitials(name);

    document.getElementById("overviewName").textContent = name;
    document.getElementById("overviewEmail").textContent = email;

    document.getElementById("profileAvatar").textContent = initials;
    document.getElementById("sidebarAvatar").textContent = initials;

    document.getElementById("sidebarName").textContent = name;
    document.getElementById("sidebarEmail").textContent = email;
}

// Load profile from PostgreSQL
async function loadProfile() {
    try {
        const data = await apiRequest("/profile");

        currentProfile = data.profile || {};

        document.getElementById("fullName").value =
            currentProfile.full_name || "";

        document.getElementById("email").value =
            currentProfile.email || "";

        document.getElementById("college").value =
            currentProfile.college || "";

        document.getElementById("course").value =
            currentProfile.course || "";

        updateProfileDisplay(currentProfile);

    } catch (error) {
        console.error("Profile loading error:", error);
        showMessage(error.message || "Unable to load profile.", true);
    }
}

// Save profile to PostgreSQL
profileForm.addEventListener("submit", async event => {
    event.preventDefault();

    const profile = {
        full_name: document.getElementById("fullName").value.trim(),
        email: document.getElementById("email").value.trim(),
        college: document.getElementById("college").value.trim(),
        course: document.getElementById("course").value.trim()
    };

    if (!profile.full_name || !profile.email) {
        showMessage("Name and email are required.", true);
        return;
    }

    try {
        const data = await apiRequest("/profile", {
    method: "PUT",
    body: JSON.stringify({
        ...profile,
        currency: document.getElementById("currency").value,
        budget_reminder:
            document.getElementById("budgetReminder").checked,
        savings_reminder:
            document.getElementById("savingsReminder").checked
    })
});

currentProfile = {
    ...currentProfile,
    ...profile
};

updateProfileDisplay(currentProfile);
showMessage(data.message || "Profile saved successfully.");

    } catch (error) {
        console.error("Profile saving error:", error);
        showMessage(error.message || "Unable to save profile.", true);
    }
});

// Reset form to the saved database profile
profileForm.addEventListener("reset", () => {
    setTimeout(() => {
        loadProfile();
    }, 0);
});

// Preferences remain in localStorage
const PREFERENCES_KEY = "campusSpendPreferences";

function loadPreferences() {
    try {
        const preferences = JSON.parse(
            localStorage.getItem(PREFERENCES_KEY) || "{}"
        );

        document.getElementById("currency").value =
            preferences.currency || "INR";

        document.getElementById("budgetReminder").checked =
            preferences.budgetReminder === true;

        document.getElementById("savingsReminder").checked =
            preferences.savingsReminder === true;

    } catch (error) {
        console.error("Preferences loading error:", error);
    }
}

preferencesForm.addEventListener("submit", event => {
    event.preventDefault();

    const preferences = {
        currency: document.getElementById("currency").value,
        budgetReminder:
            document.getElementById("budgetReminder").checked,
        savingsReminder:
            document.getElementById("savingsReminder").checked
    };

    localStorage.setItem(
        PREFERENCES_KEY,
        JSON.stringify(preferences)
    );

    showMessage("Preferences saved successfully.");
});

// Clear saved profile fields in the database
document.getElementById("clearProfileBtn").addEventListener(
    "click",
    async () => {
        const confirmed = confirm(
            "Clear your saved profile details? Your account, transactions, budgets, and savings goals will not be deleted."
        );

        if (!confirmed) return;

        showMessage(
            "Profile details cannot be cleared using this button yet.",
            true
        );
    }
);

// Logout using backend session
document.getElementById("logoutBtn").addEventListener(
    "click",
    async event => {
        event.preventDefault();

        if (!confirm("Are you sure you want to log out?")) return;

        try {
            await apiRequest("/auth/logout", {
                method: "POST"
            });

            window.location.href = "login.html";

        } catch (error) {
            console.error("Logout error:", error);
            showMessage("Unable to log out. Please try again.", true);
        }
    }
);

// Initial setup
loadProfile();
loadPreferences();
