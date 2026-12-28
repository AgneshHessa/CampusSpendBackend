
// CampusSpend Budget Management - PostgreSQL Version

const API_URL = "https://campusspend-backend-j6dv.onrender.com/api";

const budgetMonth = document.getElementById("budgetMonth");
const monthlyBudgetInput = document.getElementById("monthlyBudget");
const overallBudgetForm = document.getElementById("overallBudgetForm");
const categoryBudgetForm = document.getElementById("categoryBudgetForm");
const categoryBudgetList = document.getElementById("categoryBudgetList");
const emptyBudgets = document.getElementById("emptyBudgets");
const budgetMessage = document.getElementById("budgetMessage");

let selectedMonth = getCurrentMonth();

let transactions = [];
let monthlyBudget = 0;
let categoryBudgets = [];

// ------------------------------
// Month and currency functions
// ------------------------------

function getCurrentMonth() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;
}

function getMonthStart() {
    return `${selectedMonth}-01`;
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);
}

// ------------------------------
// API helper
// ------------------------------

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

// ------------------------------
// Load data from PostgreSQL
// ------------------------------

async function loadBudgetData() {
    try {
        const month = encodeURIComponent(getMonthStart());

        const [expenseData, monthlyData, categoryData] =
            await Promise.all([
                apiRequest("/expenses"),
                apiRequest(`/budgets/monthly?month_start=${month}`),
                apiRequest(`/budgets/category?month_start=${month}`)
            ]);

        transactions = expenseData.transactions || [];

        monthlyBudget = Number(
            monthlyData.budget?.amount || 0
        );

        categoryBudgets = categoryData.budgets || [];

        updateSummary();
        renderCategoryBudgets();

    } catch (error) {
        console.error("Budget loading error:", error);
        showMessage(error.message, true);

        if (error.message.toLowerCase().includes("login")) {
            window.location.href = "login.html";
        }
    }
}

// ------------------------------
// Transaction calculations
// ------------------------------

function isInSelectedMonth(transaction) {
    const date = String(transaction.expense_date || "");

    return date.slice(0, 7) === selectedMonth;
}

function getCategorySpending(category) {
    return transactions
        .filter(transaction =>
            transaction.transaction_type === "expense" &&
            transaction.category === category &&
            isInSelectedMonth(transaction)
        )
        .reduce((total, transaction) => {
            return total + Number(transaction.amount || 0);
        }, 0);
}

function getTotalSpending() {
    return transactions
        .filter(transaction =>
            transaction.transaction_type === "expense" &&
            isInSelectedMonth(transaction)
        )
        .reduce((total, transaction) => {
            return total + Number(transaction.amount || 0);
        }, 0);
}

// ------------------------------
// Messages
// ------------------------------

function showMessage(message, isError = false) {
    budgetMessage.textContent = message;
    budgetMessage.classList.toggle("error", isError);

    clearTimeout(showMessage.timeout);

    showMessage.timeout = setTimeout(() => {
        budgetMessage.textContent = "";
        budgetMessage.classList.remove("error");
    }, 3500);
}

// ------------------------------
// Update monthly budget summary
// ------------------------------

function updateSummary() {
    const totalBudget = monthlyBudget;
    const totalSpent = getTotalSpending();
    const remaining = totalBudget - totalSpent;

    document.getElementById("totalBudget").textContent =
        formatCurrency(totalBudget);

    document.getElementById("totalSpent").textContent =
        formatCurrency(totalSpent);

    document.getElementById("remainingBudget").textContent =
        formatCurrency(remaining);

    const percentage = totalBudget > 0
        ? (totalSpent / totalBudget) * 100
        : totalSpent > 0 ? 100 : 0;

    document.getElementById("overallPercentage").textContent =
        `${Math.round(percentage)}%`;

    const progress = document.getElementById("overallProgress");

    progress.style.width = `${Math.min(percentage, 100)}%`;

    progress.style.background = percentage > 100
        ? "#ef4444"
        : percentage >= 80
            ? "#f59e0b"
            : "#4568e8";

    document.getElementById("remainingMessage").textContent =
        remaining < 0
            ? `${formatCurrency(Math.abs(remaining))} over budget`
            : "Available to spend";

    monthlyBudgetInput.value = totalBudget || "";
}

// ------------------------------
// Render category budgets
// ------------------------------

function renderCategoryBudgets() {
    categoryBudgetList.innerHTML = "";

    const categories = [...categoryBudgets].sort((a, b) =>
        a.category.localeCompare(b.category)
    );

    emptyBudgets.hidden = categories.length > 0;

    categories.forEach(budget => {
        const category = budget.category;
        const limit = Number(budget.amount);
        const spent = getCategorySpending(category);
        const remaining = limit - spent;
        const percentage = limit > 0
            ? (spent / limit) * 100
            : 0;

        const card = document.createElement("article");
        card.className = "category-card";

        const top = document.createElement("div");
        top.className = "category-card-top";

        const details = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = category;

        const subtitle = document.createElement("p");
        subtitle.textContent = "Monthly spending limit";

        details.append(heading, subtitle);

        const actions = document.createElement("div");
        actions.className = "category-actions";

        // Edit button
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            document.getElementById("categoryName").value = category;
            document.getElementById("categoryLimit").value = limit;

            categoryBudgetForm.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

            document.getElementById("categoryLimit").focus();
        });

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-category";

        deleteButton.addEventListener("click", async () => {
            const confirmed = confirm(
                `Delete the ${category} budget?`
            );

            if (!confirmed) return;

            try {
                await apiRequest(
                    `/budgets/category/${budget.category_budget_id}`,
                    { method: "DELETE" }
                );

                await loadBudgetData();

                showMessage(`${category} budget deleted.`);

            } catch (error) {
                console.error("Delete category error:", error);
                showMessage(error.message, true);
            }
        });

        actions.append(editButton, deleteButton);
        top.append(details, actions);

        const amount = document.createElement("div");
        amount.className = "category-amount";
        amount.textContent = formatCurrency(spent);

        const limitText = document.createElement("span");
        limitText.textContent = ` / ${formatCurrency(limit)}`;

        amount.appendChild(limitText);

        const progressTrack = document.createElement("div");
        progressTrack.className = "category-progress";

        const progressFill = document.createElement("div");
        progressFill.className = "category-progress-fill";

        progressFill.style.width =
            `${Math.min(percentage, 100)}%`;

        if (percentage > 100) {
            progressFill.classList.add("over-budget");
        }

        progressTrack.appendChild(progressFill);

        const footer = document.createElement("div");
        footer.className = "category-footer";

        const status = document.createElement("span");
        status.textContent = `${Math.round(percentage)}% used`;

        const remainingText = document.createElement("span");

        remainingText.textContent = remaining < 0
            ? `${formatCurrency(Math.abs(remaining))} over`
            : `${formatCurrency(remaining)} left`;

        footer.append(status, remainingText);

        card.append(top, amount, progressTrack, footer);

        categoryBudgetList.appendChild(card);
    });
}

// ------------------------------
// Save monthly budget
// ------------------------------

overallBudgetForm.addEventListener("submit", async event => {
    event.preventDefault();

    const value = Number(monthlyBudgetInput.value);

    if (!Number.isFinite(value) || value <= 0) {
        showMessage("Enter a budget amount greater than zero.", true);
        return;
    }

    try {
        const result = await apiRequest("/budgets/monthly", {
            method: "POST",
            body: JSON.stringify({
                month_start: getMonthStart(),
                amount: value
            })
        });

        monthlyBudget = Number(result.budget.amount);

        updateSummary();

        showMessage("Monthly budget saved successfully!");

    } catch (error) {
        console.error("Save monthly budget error:", error);
        showMessage(error.message, true);
    }
});

// ------------------------------
// Save or update category budget
// ------------------------------

categoryBudgetForm.addEventListener("submit", async event => {
    event.preventDefault();

    const category = document
        .getElementById("categoryName")
        .value.trim();

    const limit = Number(
        document.getElementById("categoryLimit").value
    );

    if (!category) {
        showMessage("Enter a category name.", true);
        return;
    }

    if (!Number.isFinite(limit) || limit <= 0) {
        showMessage(
            "Enter a category budget greater than zero.",
            true
        );
        return;
    }

    try {
        await apiRequest("/budgets/category", {
            method: "POST",
            body: JSON.stringify({
                month_start: getMonthStart(),
                category: category,
                amount: limit
            })
        });

        await loadBudgetData();

        categoryBudgetForm.reset();

        showMessage(`${category} budget saved successfully!`);

    } catch (error) {
        console.error("Save category budget error:", error);
        showMessage(error.message, true);
    }
});

// ------------------------------
// Change selected month
// ------------------------------

budgetMonth.value = selectedMonth;

budgetMonth.addEventListener("change", async () => {
    if (!budgetMonth.value) {
        budgetMonth.value = selectedMonth;
        return;
    }

    selectedMonth = budgetMonth.value;

    await loadBudgetData();
});



// ------------------------------
// Refresh page data
// ------------------------------

window.addEventListener("focus", () => {
    loadBudgetData();
});

// ------------------------------
// Initial page setup
// ------------------------------

loadBudgetData();
