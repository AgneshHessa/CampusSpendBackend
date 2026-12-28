
const API_URL = "https://campusspend-backend-j6dv.onrender.com/api";

document.addEventListener("DOMContentLoaded", () => {
    loadProfile();
    setupLogout();
    setupDeleteAccount();
});

// =====================================
// LOAD PROFILE
// =====================================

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
        const profile = result.profile || result;

        displayProfile(profile);

    } catch (error) {
        console.error("Profile loading error:", error);

        document.getElementById("profileMessage").textContent =
            "Unable to load your profile. Please try again.";
    }
}

// =====================================
// DISPLAY PROFILE
// =====================================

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

    // Generate initials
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

// =====================================
// LOGOUT FUNCTIONALITY
// =====================================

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

    // Close popup outside
    logoutModal.addEventListener("click", (event) => {
        if (event.target === logoutModal) {
            logoutModal.classList.remove("show");
        }
    });
}

// =====================================
// DELETE ACCOUNT FUNCTIONALITY
// =====================================

function setupDeleteAccount() {

    const deleteButton = document.getElementById("deleteAccountBtn");
    const deleteModal = document.getElementById("deleteModal");
    const cancelDelete = document.getElementById("cancelDelete");
    const confirmDelete = document.getElementById("confirmDelete");

    if (!deleteButton || !deleteModal || !cancelDelete || !confirmDelete) {
        console.error("Delete account HTML elements are missing.");
        return;
    }

    // Keep the rest of your existing function unchanged.

    // Open delete confirmation popup
    deleteButton.addEventListener("click", () => {
        deleteModal.classList.add("show");
    });

    // Cancel account deletion
    cancelDelete.addEventListener("click", () => {
        deleteModal.classList.remove("show");
    });

    // Close popup when clicking outside
    deleteModal.addEventListener("click", (event) => {
        if (event.target === deleteModal) {
            deleteModal.classList.remove("show");
        }
    });

    // Confirm account deletion
    confirmDelete.addEventListener("click", async () => {

        const originalText = confirmDelete.textContent;

        try {

            confirmDelete.disabled = true;
            deleteButton.disabled = true;

            confirmDelete.textContent = "Deleting...";

            // Send account deletion request
            const response = await fetch(`${API_URL}/profile/account`, {
                method: "DELETE",
                credentials: "include"
            });

            const result = await response.json().catch(() => ({}));

            if (response.status === 401) {
                window.location.href = "login.html";
                return;
            }

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to delete your account."
                );
            }

            // Account successfully deleted
            alert("Your CampusSpend account has been permanently deleted.");

            // Redirect to login page
            window.location.href = "login.html";

        } catch (error) {

            console.error("Account deletion error:", error);

            alert(error.message || "Something went wrong. Please try again.");

            confirmDelete.disabled = false;
            deleteButton.disabled = false;
            confirmDelete.textContent = originalText;
        }
    });
}
