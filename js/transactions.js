
document.addEventListener("DOMContentLoaded", async function () {

    const API_URL = "https://campusspend-backend-j6dv.onrender.com/api";

    const currency = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });

    const formSection = document.getElementById("transactionFormSection");
    const form = document.getElementById("transactionForm");
    const tableBody = document.getElementById("transactionTableBody");
    const emptyState = document.getElementById("emptyState");
    const formMessage = document.getElementById("formMessage");

    const nameInput = document.getElementById("transactionName");
    const amountInput = document.getElementById("transactionAmount");
    const typeInput = document.getElementById("transactionType");
    const categoryInput = document.getElementById("transactionCategory");
    const dateInput = document.getElementById("transactionDate");
    const noteInput = document.getElementById("transactionNote");

    const searchInput = document.getElementById("searchInput");
    const typeFilter = document.getElementById("typeFilter");
    const categoryFilter = document.getElementById("categoryFilter");

    let transactions = [];
    let editingTransactionId = null;

    function todayString() {
        const now = new Date();
        const localDate = new Date(
            now.getTime() - now.getTimezoneOffset() * 60000
        );
        return localDate.toISOString().slice(0, 10);
    }

    dateInput.value = todayString();
    dateInput.max = todayString();

    // Convert database records into the format used by this page
    function formatTransaction(transaction) {
        return {
            id: transaction.expense_id,
            name: transaction.title,
            amount: Number(transaction.amount),
            type: transaction.transaction_type,
            category: transaction.category,
            date: String(transaction.expense_date).slice(0, 10),
            note: transaction.notes || ""
        };
    }

    // Load transactions from PostgreSQL
    async function loadTransactions() {
        try {
            const response = await fetch(`${API_URL}/expenses`, {
                method: "GET",
                credentials: "include"
            });

            if (response.status === 401) {
                window.location.href = "login.html";
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load transactions.");
            }

            transactions = (data.transactions || []).map(formatTransaction);

            updateSummary();
            renderTransactions();

        } catch (error) {
            console.error("Load transactions error:", error);
            alert("Unable to load transactions. Please check the server.");
        }
    }

    function isCurrentMonth(transaction) {
        if (!transaction.date) return false;

        const date = transaction.date.split("-");

        const today = new Date();

        return (
            Number(date[1]) - 1 === today.getMonth() &&
            Number(date[0]) === today.getFullYear()
        );
    }

    function updateSummary() {
        let income = 0;
        let expenses = 0;

        transactions.filter(isCurrentMonth).forEach(function (transaction) {
            if (transaction.type === "income") {
                income += transaction.amount;
            } else if (transaction.type === "expense") {
                expenses += transaction.amount;
            }
        });

        document.getElementById("incomeTotal").textContent =
            currency.format(income);

        document.getElementById("expenseTotal").textContent =
            currency.format(expenses);

        document.getElementById("netTotal").textContent =
            currency.format(income - expenses);
    }

    function createCell(text) {
        const cell = document.createElement("td");
        cell.textContent = text;
        return cell;
    }

    function renderTransactions() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        const selectedType = typeFilter.value;
        const selectedCategory = categoryFilter.value;

        const filtered = transactions.filter(function (transaction) {
            const searchableText = [
                transaction.name,
                transaction.category,
                transaction.note,
                transaction.date
            ].join(" ").toLowerCase();

            return (
                searchableText.includes(searchTerm) &&
                (selectedType === "all" || transaction.type === selectedType) &&
                (selectedCategory === "all" ||
                    transaction.category === selectedCategory)
            );
        }).sort(function (a, b) {
            return b.date.localeCompare(a.date);
        });

        tableBody.replaceChildren();

        document.getElementById("recordCount").textContent =
            filtered.length + (filtered.length === 1 ? " record" : " records");

        emptyState.hidden = filtered.length !== 0;

        filtered.forEach(function (transaction) {
            const row = document.createElement("tr");
            const isIncome = transaction.type === "income";

            const nameCell = createCell(transaction.name || "Transaction");
            const categoryCell = createCell(transaction.category || "Other");

            const dateCell = createCell(
                transaction.date
                    ? new Date(transaction.date + "T12:00:00")
                        .toLocaleDateString("en-IN")
                    : "—"
                    
            );

            const amountCell = createCell(
                (isIncome ? "+ " : "− ") +
                currency.format(transaction.amount)
            );

            amountCell.className = isIncome
                ? "amount-income"
                : "amount-expense";

            const typeCell = document.createElement("td");
            const badge = document.createElement("span");

            badge.className = "type-badge " +
                (isIncome ? "income" : "expense");

            badge.textContent = isIncome ? "Income" : "Expense";
            typeCell.appendChild(badge);

            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "delete-button";
            editButton.textContent = "EDIT";

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-button";
            deleteButton.textContent = "DELETE";
            editButton.addEventListener("click", function () {
                editingTransactionId = transaction.id;

                nameInput.value = transaction.name;
                amountInput.value = transaction.amount;
                typeInput.value = transaction.type;
                categoryInput.value = transaction.category;
                dateInput.value = transaction.date;
                noteInput.value = transaction.note;

                formSection.querySelector("h2").textContent = "Edit Transaction";

                openForm();
            });

            deleteButton.addEventListener("click", async function () {

                if (!confirm("Delete this transaction?")) return;

                try {
                    const response = await fetch(
                        `${API_URL}/expenses/${transaction.id}`,
                        {
                            method: "DELETE",
                            credentials: "include"
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || "Delete failed.");
                    }

                    await loadTransactions();

                } catch (error) {
                    console.error("Delete transaction error:", error);
                    alert(error.message);
                }
            });
                        
            actionCell.appendChild(editButton);

            actionCell.appendChild(document.createTextNode(" / "));

            actionCell.appendChild(deleteButton);

            row.append(
                nameCell,
                categoryCell,
                dateCell,
                amountCell,
                typeCell,
                actionCell
            );

            tableBody.appendChild(row);
        });
    }

    function openForm() {
        formSection.hidden = false;
        formMessage.textContent = "";
        nameInput.focus();

        formSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    function closeForm() {
    formSection.hidden = true;
    formMessage.textContent = "";

    form.reset();
    dateInput.value = todayString();

    editingTransactionId = null;

    formSection.querySelector("h2").textContent = "Add Transaction";
}

    document.getElementById("openFormButton").addEventListener(
        "click", openForm
    );

    document.getElementById("closeFormButton").addEventListener(
        "click", closeForm
    );

    document.getElementById("cancelFormButton").addEventListener(
        "click", closeForm
    );

    // Add transaction to PostgreSQL
    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        formMessage.textContent = "";

        const name = nameInput.value.trim();
        const amount = Number(amountInput.value);
        const type = typeInput.value;
        const category = categoryInput.value;
        const date = dateInput.value;
        const note = noteInput.value.trim();

        if (!name || !Number.isFinite(amount) || amount <= 0) {
            formMessage.textContent = "Enter a valid name and amount.";
            return;
        }

        if (!["income", "expense"].includes(type)) {
            formMessage.textContent = "Select a valid transaction type.";
            return;
        }

        if (!date || date > todayString()) {
            formMessage.textContent = "Choose a valid transaction date.";
            return;
        }

        try {
    const response = await fetch(
        editingTransactionId
            ? `${API_URL}/expenses/${editingTransactionId}`
            : `${API_URL}/expenses`,
        {
            method: editingTransactionId ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                title: name,
                amount: amount,
                transaction_type: type,
                category: category,
                expense_date: date,
                notes: note
            })
        }
    );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save transaction.");
            }

            formMessage.textContent = editingTransactionId
                ? "Transaction updated successfully!"
                    : "Transaction added successfully!";

            await loadTransactions();
            closeForm();

        } catch (error) {
            console.error("Add transaction error:", error);
            formMessage.textContent = error.message;
        }
    });

    searchInput.addEventListener("input", renderTransactions);
    typeFilter.addEventListener("change", renderTransactions);
    categoryFilter.addEventListener("change", renderTransactions);

    // Initial data loading
    await loadTransactions();
});