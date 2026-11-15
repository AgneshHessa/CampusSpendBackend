
document.addEventListener("DOMContentLoaded", async function () {

    const API_URL = "http://127.0.0.1:3000/api";

    const currency = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });

    // Display today's date
    const dateElement = document.getElementById("currentDate");

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    // Get current month
    const today = new Date();

    const monthStart =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") +
        "-01";

    try {

        // 1. Fetch expenses and income from backend
        const expenseResponse = await fetch(`${API_URL}/expenses`, {
            method: "GET",
            credentials: "include"
        });

        if (expenseResponse.status === 401) {
            alert("Please login first.");
            window.location.href = "login.html";
            return;
        }

        if (!expenseResponse.ok) {
            throw new Error("Unable to load transactions.");
        }

        const expenseData = await expenseResponse.json();

        const transactions = expenseData.transactions || [];

        // 2. Fetch monthly budget
        const budgetResponse = await fetch(
            `${API_URL}/budgets/monthly?month_start=${monthStart}`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        if (!budgetResponse.ok) {
            throw new Error("Unable to load monthly budget.");
        }

        const budgetData = await budgetResponse.json();

        // Support either a direct row or an object containing a budget
        const budgetRecord = budgetData.budget || budgetData;
        const budget = Number(budgetRecord.amount) || 0;

        // 3. Calculate current month's income and expenses
        const monthlyTransactions = transactions.filter(function (transaction) {

            if (!transaction.expense_date) return false;

            const date = new Date(transaction.expense_date);

            return (
                date.getMonth() === today.getMonth() &&
                date.getFullYear() === today.getFullYear()
            );
        });

        let income = 0;
        let expenses = 0;

        monthlyTransactions.forEach(function (transaction) {

            const amount = Number(transaction.amount) || 0;

            if (transaction.transaction_type === "income") {
                income += amount;
            } else if (transaction.transaction_type === "expense") {
                expenses += amount;
            }
        });

        const balance = income - expenses;
        const remaining = Math.max(budget - expenses, 0);

        const percentage = budget > 0
            ? Math.min((expenses / budget) * 100, 100)
            : 0;

        // 4. Update dashboard summary cards
        document.getElementById("totalBalance").textContent =
            currency.format(balance);

        document.getElementById("totalIncome").textContent =
            currency.format(income);

        document.getElementById("totalExpenses").textContent =
            currency.format(expenses);

        document.getElementById("monthlyBudget").textContent =
            currency.format(budget);

        document.getElementById("budgetSpent").textContent =
            currency.format(expenses);

        document.getElementById("budgetRemaining").textContent =
            currency.format(remaining);

        document.getElementById("budgetPercentage").textContent =
            Math.round(percentage) + "%";

        document.getElementById("budgetProgress").style.width =
            percentage + "%";

        document.getElementById("budgetCirclePercentage").textContent =
            Math.round(percentage) + "%";

        document.getElementById("budgetCircle").style.background =
            `conic-gradient(#5367e8 ${percentage}%, #edf0f7 ${percentage}%)`;

        // 5. Display recent transactions
        const transactionTable =
            document.getElementById("recentTransactions");

        transactionTable.innerHTML = "";

        const recentTransactions = [...transactions]
            .sort(function (a, b) {
                return new Date(b.expense_date) -
                       new Date(a.expense_date);
            })
            .slice(0, 5);

        if (recentTransactions.length === 0) {

            transactionTable.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-state">
                        No transactions yet. Add your first transaction
                        to see it here.
                    </td>
                </tr>
            `;

        } else {

            recentTransactions.forEach(function (transaction) {

                const row = document.createElement("tr");

                const isIncome =
                    transaction.transaction_type === "income";

                const nameCell = document.createElement("td");
                nameCell.textContent = transaction.title || "Transaction";

                const categoryCell = document.createElement("td");
                categoryCell.textContent = transaction.category || "Other";

                const dateCell = document.createElement("td");
                dateCell.textContent = transaction.expense_date
                    ? new Date(
                        transaction.expense_date
                    ).toLocaleDateString("en-IN")
                    : "—";

                const amountCell = document.createElement("td");

                amountCell.textContent =
                    (isIncome ? "+ " : "− ") +
                    currency.format(Number(transaction.amount) || 0);

                amountCell.className = isIncome
                    ? "amount-income"
                    : "amount-expense";

                const typeCell = document.createElement("td");
                const badge = document.createElement("span");

                badge.className = "type-badge " +
                    (isIncome ? "income" : "expense");

                badge.textContent = isIncome ? "Income" : "Expense";

                typeCell.appendChild(badge);

                row.append(
                    nameCell,
                    categoryCell,
                    dateCell,
                    amountCell,
                    typeCell
                );

                transactionTable.appendChild(row);
            });
        }

        // 6. Remove the demo-data message
        const note = document.querySelector(".transaction-note");

        if (note) {
            note.textContent =
                "Your dashboard is displaying your account data.";
        }

    } catch (error) {

        console.error("Dashboard error:", error);

        alert(
            "Unable to load dashboard data. Please check your server connection."
        );
    }
});
