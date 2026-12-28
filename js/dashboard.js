
document.addEventListener("DOMContentLoaded", async function () {

    const API_URL = "https://campusspend-backend-j6dv.onrender.com/api";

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

        // 5. Generate dynamic January-December spending chart
        const months = [
            "Jan", "Feb", "Mar", "Apr",
            "May", "Jun", "Jul", "Aug",
            "Sep", "Oct", "Nov", "Dec"
        ];

        const monthlySpending = Array(12).fill(0);
        const currentYear = today.getFullYear();

        transactions.forEach(function (transaction) {

            if (
                transaction.transaction_type !== "expense" ||
                !transaction.expense_date
            ) {
                return;
            }

            // Read the date without timezone shifting
            const datePart = String(transaction.expense_date).slice(0, 10);
            const dateParts = datePart.split("-");

            if (dateParts.length !== 3) return;

            const year = Number(dateParts[0]);
            const month = Number(dateParts[1]);

            if (
                year === currentYear &&
                month >= 1 &&
                month <= 12
            ) {
                monthlySpending[month - 1] +=
                    Number(transaction.amount) || 0;
            }
        });

        const maxSpending = Math.max(...monthlySpending);

        // Calculate a suitable Y-axis scale
        let step;

        if (maxSpending === 0) {
            step = 1000;
        } else {
            const rawStep = maxSpending / 5;
            const magnitude = Math.pow(
                10,
                Math.floor(Math.log10(rawStep))
            );

            const normalized = rawStep / magnitude;

            let niceNumber;

            if (normalized <= 1) {
                niceNumber = 1;
            } else if (normalized <= 2) {
                niceNumber = 2;
            } else if (normalized <= 5) {
                niceNumber = 5;
            } else {
                niceNumber = 10;
            }

            step = niceNumber * magnitude;
        }

        const axisMaximum = step * 5;

        // Update Y-axis labels
        const yLabels = document.getElementById("chartYLabels");

        if (yLabels) {
            yLabels.innerHTML = "";

            for (let i = 5; i >= 0; i--) {
                const label = document.createElement("span");

                label.textContent = currency.format(step * i);

                yLabels.appendChild(label);
            }
        }

        // Generate all 12 monthly bars
        const chart = document.getElementById("spendingChart");

        if (chart) {
            chart.innerHTML = "";

            monthlySpending.forEach(function (amount, index) {

                const column = document.createElement("div");
                column.className = "chart-column";

                const bar = document.createElement("div");
                bar.className = "chart-bar";

                const barHeight = (amount / axisMaximum) * 100;

                bar.style.height = barHeight + "%";

                if (index === today.getMonth()) {
                    bar.classList.add("current-bar");
                }

                bar.title = months[index] + ": " + currency.format(amount);

                const monthLabel = document.createElement("span");
                monthLabel.textContent = months[index];

                column.appendChild(bar);
                column.appendChild(monthLabel);

                chart.appendChild(column);
            });
        }

        // 6. Display recent transactions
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

        // 7. Update transaction message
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
