// CampusSpend Savings Goals - PostgreSQL Backend

const API_URL = "https://campusspend-backend-j6dv.onrender.com/api";

// HTML elements
const goalFormPanel = document.getElementById("goalFormPanel");
const goalForm = document.getElementById("goalForm");
const goalsList = document.getElementById("goalsList");
const emptyGoals = document.getElementById("emptyGoals");
const goalFilter = document.getElementById("goalFilter");
const goalMessage = document.getElementById("goalMessage");

// Format money in Indian Rupees
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);
}

// Get today's date in YYYY-MM-DD format
function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Create an HTML element safely
function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

// Show success or error messages
function showMessage(message, isError = false) {
    goalMessage.textContent = message;
    goalMessage.classList.toggle("error", isError);

    clearTimeout(showMessage.timeout);

    showMessage.timeout = setTimeout(() => {
        goalMessage.textContent = "";
        goalMessage.classList.remove("error");
    }, 3500);
}

// Common API request function
async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

// Convert database goals into frontend format
function formatGoal(row) {
    return {
        id: String(row.goal_id),
        name: row.goal_name,
        category: row.category || "Other",
        target: Number(row.target_amount),
        saved: Number(row.saved_amount),
        deadline: row.target_date
            ? String(row.target_date).slice(0, 10)
            : "",
        description: row.description || ""
    };
}

// Get goals from PostgreSQL
async function getGoals() {
    const data = await apiRequest("/goals");

    return (data.goals || []).map(formatGoal);
}

// Show or hide the create-goal form
function openForm() {
    goalFormPanel.hidden = false;

    goalFormPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    document.getElementById("goalName").focus();
}

function closeForm() {
    goalFormPanel.hidden = true;
    goalForm.reset();

    document.getElementById("goalInitial").value = "0";
}

// Calculate and display summary cards
function renderSummary(goals) {
    const totalSaved = goals.reduce(
        (sum, goal) => sum + goal.saved,
        0
    );

    const totalRemaining = goals.reduce(
        (sum, goal) =>
            sum + Math.max(goal.target - goal.saved, 0),
        0
    );

    const completed = goals.filter(
        goal => goal.saved >= goal.target
    ).length;

    document.getElementById("totalGoals").textContent =
        goals.length;

    document.getElementById("totalSaved").textContent =
        formatCurrency(totalSaved);

    document.getElementById("totalRemaining").textContent =
        formatCurrency(totalRemaining);

    document.getElementById("completedGoals").textContent =
        completed;
}

// Select an icon for each category
function getCategoryIcon(category) {
    const icons = {
        "Education": "📚",
        "Technology": "💻",
        "Travel": "✈️",
        "Emergency Fund": "🛡️",
        "Personal": "🎯",
        "Other": "💰"
    };

    return icons[category] || "💰";
}

// Create a contribution form for an individual goal
function createContributionForm(goal, completed) {
    const form = createElement("form", "contribution-form");

    const group = createElement("div", "input-group");

    const label = createElement(
        "label",
        "",
        "Add savings contribution (₹)"
    );

    const input = document.createElement("input");
    input.type = "number";
    input.min = "0.01";
    input.step = "0.01";
    input.placeholder = "Enter amount";
    input.required = true;
    input.disabled = completed;

    const button = createElement(
        "button",
        "",
        completed ? "Goal Reached" : "Add Savings"
    );

    button.type = "submit";
    button.disabled = completed;

    group.append(label, input);
    form.append(group, button);

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const amount = Number(input.value);

        if (!Number.isFinite(amount) || amount <= 0) {
            showMessage(
                "Enter a contribution greater than zero.",
                true
            );
            return;
        }

        const remaining = goal.target - goal.saved;

        if (amount > remaining) {
            showMessage(
                `You can add up to ${formatCurrency(remaining)} to this goal.`,
                true
            );
            return;
        }

        const newSaved = goal.saved + amount;

        try {
            await apiRequest(`/goals/${goal.id}`, {
                method: "PUT",
                body: JSON.stringify({
                    goal_name: goal.name,
                    target_amount: goal.target,
                    saved_amount: newSaved,
                    target_date: goal.deadline || null,
                    category: goal.category,
                    description: goal.description
                })
            });

            await renderGoals();

            showMessage(
                newSaved >= goal.target
                    ? `Congratulations! You reached "${goal.name}".`
                    : `Savings added to "${goal.name}".`
            );

        } catch (error) {
            console.error("Contribution error:", error);
            showMessage(error.message, true);
        }
    });

    return form;
}

// Create a goal card
function createGoalCard(goal) {
    const target = goal.target;
    const saved = goal.saved;
    const completed = saved >= target;
    const percentage = Math.min((saved / target) * 100, 100);

    const card = createElement("article", "goal-card");

    const top = createElement("div", "goal-card-top");
    const titleArea = createElement("div", "goal-card-title-area");

    const icon = createElement(
        "div",
        "goal-emoji",
        getCategoryIcon(goal.category)
    );

    const titleDetails = document.createElement("div");

    const title = createElement("h3", "goal-title", goal.name);

    const category = createElement(
        "p",
        "goal-category",
        goal.category || "Other"
    );

    titleDetails.append(title, category);
    titleArea.append(icon, titleDetails);

    const actions = createElement("div", "goal-card-actions");

    const editButton = createElement("button", "goal-action-btn", "Edit");
    editButton.type = "button";

    editButton.setAttribute("aria-label", `Edit ${goal.name}`);

    editButton.addEventListener("click", () => {
        editGoal(goal.id);
    });

    const deleteButton = createElement(
        "button",
        "goal-action-btn delete",
        "Delete"
    );

    deleteButton.type = "button";

    deleteButton.setAttribute("aria-label", `Delete ${goal.name}`);

    deleteButton.addEventListener("click", () => {
        deleteGoal(goal.id);
    });

    actions.append(editButton, deleteButton);
    top.append(titleArea, actions);

    const description = goal.description
        ? createElement("p", "goal-description", goal.description)
        : null;

    const amountRow = createElement("div", "goal-amount-row");

    const currentAmount = createElement(
        "div",
        "goal-current-amount",
        formatCurrency(saved)
    );

    currentAmount.appendChild(
        createElement(
            "small",
            "",
            completed ? "Target reached!" : "Amount saved"
        )
    );

    const targetAmount = createElement(
        "div",
        "goal-target-amount",
        `Target: ${formatCurrency(target)}`
    );

    amountRow.append(currentAmount, targetAmount);

    const progressTrack = createElement(
        "div",
        "goal-progress-track"
    );

    const progressFill = createElement(
        "div",
        "goal-progress-fill"
    );

    progressFill.style.width = `${percentage}%`;

    if (completed) {
        progressFill.classList.add("completed");
    }

    progressTrack.appendChild(progressFill);

    const progressInfo = createElement(
        "div",
        "goal-progress-info"
    );

    progressInfo.append(
        createElement("span", "", `${Math.round(percentage)}% completed`),
        createElement(
            "span",
            "",
            `${formatCurrency(Math.max(target - saved, 0))} remaining`
        )
    );

    card.append(top);

    if (description) {
        card.appendChild(description);
    }

    card.append(amountRow, progressTrack, progressInfo);

    if (goal.deadline) {
        const deadlineDate = new Date(
            `${goal.deadline}T00:00:00`
        );

        const deadlineText = deadlineDate.toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );

        card.appendChild(
            createElement(
                "div",
                "goal-deadline",
                `Target date: ${deadlineText}`
            )
        );
    }

    let statusText = "In Progress";
    let statusClass = "goal-status";

    if (completed) {
        statusText = "Completed";
        statusClass += " completed-status";
    } else if (goal.deadline && goal.deadline < getToday()) {
        statusText = "Past Target Date";
        statusClass += " overdue-status";
    }

    card.appendChild(
        createElement("span", statusClass, statusText)
    );

    card.appendChild(
        createContributionForm(goal, completed)
    );

    return card;
}

// Display goals and apply filters
async function renderGoals() {
    try {
        const goals = await getGoals();

        renderSummary(goals);

        const filter = goalFilter.value;

        let filteredGoals = goals;

        if (filter === "active") {
            filteredGoals = goals.filter(
                goal => goal.saved < goal.target
            );
        } else if (filter === "completed") {
            filteredGoals = goals.filter(
                goal => goal.saved >= goal.target
            );
        }

        goalsList.innerHTML = "";

        if (filteredGoals.length === 0) {
            emptyGoals.hidden = false;
        } else {
            emptyGoals.hidden = true;

            filteredGoals.forEach(goal => {
                goalsList.appendChild(createGoalCard(goal));
            });
        }

    } catch (error) {
        console.error("Unable to load goals:", error);

        goalsList.innerHTML = "";
        emptyGoals.hidden = false;

        showMessage(error.message, true);
    }
}

// Create a new goal
goalForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = document.getElementById("goalName").value.trim();
    const category = document.getElementById("goalCategory").value;
    const target = Number(document.getElementById("goalTarget").value);
    const initial = Number(document.getElementById("goalInitial").value);
    const deadline = document.getElementById("goalDeadline").value;
    const description = document.getElementById("goalDescription").value.trim();

    if (!name) {
        showMessage("Please enter a goal name.", true);
        return;
    }

    if (!Number.isFinite(target) || target <= 0) {
        showMessage("Enter a valid target amount.", true);
        return;
    }

    if (!Number.isFinite(initial) || initial < 0 || initial > target) {
        showMessage(
            "Initial savings must be between zero and the target amount.",
            true
        );
        return;
    }
    // Prevent past deadlines
    if (deadline && deadline < getToday()) {
    showMessage("Choose today or a future target date.", true);
    return;
    }

    try {
        await apiRequest("/goals", {
            method: "POST",
            body: JSON.stringify({
                goal_name: name,
                category: category || "Other",
                target_amount: target,
                saved_amount: initial,
                target_date: deadline || null,
                description: description || null
            })
        });

        closeForm();
        await renderGoals();

        showMessage("Savings goal created successfully!");

    } catch (error) {
        console.error("Create goal error:", error);
        showMessage(error.message, true);
    }
});

// Edit a goal
async function editGoal(id) {
    try {
        const goals = await getGoals();
        const goal = goals.find(item => item.id === String(id));

        if (!goal) {
            showMessage("Goal not found.", true);
            return;
        }

        const newName = prompt("Enter goal name:", goal.name);

        if (newName === null) {
            return;
        }

        const name = newName.trim();

        if (!name) {
            showMessage("Goal name cannot be empty.", true);
            return;
        }

        const newTargetInput = prompt(
            "Enter new target amount in ₹:",
            String(goal.target)
        );

        if (newTargetInput === null) {
            return;
        }

        const newTarget = Number(newTargetInput);

        if (!Number.isFinite(newTarget) || newTarget <= 0) {
            showMessage("Enter a valid target amount.", true);
            return;
        }

        if (newTarget < goal.saved) {
            showMessage(
                "The target cannot be lower than the amount already saved.",
                true
            );
            return;
        }

        await apiRequest(`/goals/${goal.id}`, {
            method: "PUT",
            body: JSON.stringify({
                goal_name: name,
                target_amount: newTarget,
                saved_amount: goal.saved,
                target_date: goal.deadline || null,
                category: goal.category,
                description: goal.description
            })
        });

        await renderGoals();

        showMessage("Savings goal updated successfully.");

    } catch (error) {
        console.error("Edit goal error:", error);
        showMessage(error.message, true);
    }
}

// Delete a goal
async function deleteGoal(id) {
    try {
        const goals = await getGoals();
        const goal = goals.find(item => item.id === String(id));

        if (!goal) {
            showMessage("Goal not found.", true);
            return;
        }

        if (!confirm(`Delete the savings goal "${goal.name}"?`)) {
            return;
        }

        await apiRequest(`/goals/${goal.id}`, {
            method: "DELETE"
        });

        await renderGoals();

        showMessage(`Savings goal "${goal.name}" deleted.`);

    } catch (error) {
        console.error("Delete goal error:", error);
        showMessage(error.message, true);
    }
}

// Form buttons
document.getElementById("openGoalForm").addEventListener(
    "click",
    openForm
);

document.getElementById("emptyCreateGoal").addEventListener(
    "click",
    openForm
);

document.getElementById("closeGoalForm").addEventListener(
    "click",
    closeForm
);

document.getElementById("cancelGoal").addEventListener(
    "click",
    closeForm
);

// Goal filter
goalFilter.addEventListener("change", renderGoals);

// Initial page setup
renderGoals();