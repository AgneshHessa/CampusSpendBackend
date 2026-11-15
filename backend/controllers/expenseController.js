
const pool = require("../db");

// 1. Add a new transaction

const addExpense = async (req, res) => {
    try {
        const {
            title,
            amount,
            transaction_type,
            category,
            expense_date,
            notes
        } = req.body;

        // Check required fields
        if (
            typeof title !== "string" ||
            !title.trim() ||
            amount === undefined ||
            amount === null ||
            amount === "" ||
            typeof transaction_type !== "string" ||
            typeof category !== "string" ||
            !category.trim()
        ) {
            return res.status(400).json({
                message: "Please provide all required transaction details."
            });
        }

        // Validate title and category length
        if (title.trim().length > 150 || category.trim().length > 100) {
            return res.status(400).json({
                message: "Title or category is too long."
            });
        }

        // Validate amount
        const numericAmount = Number(amount);

        if (
            !Number.isFinite(numericAmount) ||
            numericAmount <= 0 ||
            numericAmount > 9999999999
        ) {
            return res.status(400).json({
                message: "Amount must be a valid number greater than zero."
            });
        }

        // Validate transaction type
        if (!["income", "expense"].includes(transaction_type)) {
            return res.status(400).json({
                message: "Transaction type must be income or expense."
            });
        }

        // Validate optional notes
        if (notes !== undefined && notes !== null &&
            (typeof notes !== "string" || notes.length > 1000)) {
            return res.status(400).json({
                message: "Notes must be text with a maximum of 1000 characters."
            });
        }

        // Validate optional date
        if (expense_date) {
            if (
                typeof expense_date !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(expense_date)
            ) {
                return res.status(400).json({
                    message: "Date must be in YYYY-MM-DD format."
                });
            }

            const date = new Date(`${expense_date}T00:00:00Z`);

            if (
                Number.isNaN(date.getTime()) ||
                date.toISOString().slice(0, 10) !== expense_date
            ) {
                return res.status(400).json({
                    message: "Please provide a valid date."
                });
            }
        }

        const result = await pool.query(
            `INSERT INTO expenses
             (user_id, title, amount, transaction_type,
              category, expense_date, notes)
             VALUES ($1, $2, $3, $4, $5,
                     COALESCE($6::date, CURRENT_DATE), $7)
             RETURNING *`,
            [
                req.user.user_id,
                title.trim(),
                numericAmount,
                transaction_type,
                category.trim(),
                expense_date || null,
                notes ? notes.trim() : null
            ]
        );

        return res.status(201).json({
            message: "Transaction added successfully!",
            transaction: result.rows[0]
        });

    } catch (error) {
        console.error("Add transaction error:", error.message);

        return res.status(500).json({
            message: "Unable to add transaction."
        });
    }
};


// 2. Get all transactions of the logged-in student
const getExpenses = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT *
             FROM expenses
             WHERE user_id = $1
             ORDER BY expense_date DESC, expense_id DESC`,
            [req.user.user_id]
        );

        res.status(200).json({
            message: "Transactions retrieved successfully!",
            transactions: result.rows
        });

    } catch (error) {
        console.error("Get transactions error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve transactions."
        });
    }
};


// 3. Update a transaction

const updateExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            amount,
            transaction_type,
            category,
            expense_date,
            notes
        } = req.body;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            title.trim().length > 150 ||
            typeof category !== "string" ||
            !category.trim() ||
            category.trim().length > 100
        ) {
            return res.status(400).json({
                message: "Please provide a valid title and category."
            });
        }

        if (
            amount === undefined ||
            amount === null ||
            amount === "" ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0 ||
            Number(amount) > 9999999999
        ) {
            return res.status(400).json({
                message: "Amount must be greater than zero."
            });
        }

        if (!["income", "expense"].includes(transaction_type)) {
            return res.status(400).json({
                message: "Invalid transaction type."
            });
        }

        if (
            notes !== undefined &&
            notes !== null &&
            (typeof notes !== "string" || notes.length > 1000)
        ) {
            return res.status(400).json({
                message: "Notes must be text with a maximum of 1000 characters."
            });
        }

        if (expense_date) {
            const validDate =
                /^\d{4}-\d{2}-\d{2}$/.test(expense_date) &&
                !Number.isNaN(
                    new Date(`${expense_date}T00:00:00Z`).getTime()
                ) &&
                new Date(`${expense_date}T00:00:00Z`)
                    .toISOString()
                    .startsWith(expense_date);

            if (!validDate) {
                return res.status(400).json({
                    message: "Please provide a valid transaction date."
                });
            }
        }

        const result = await pool.query(
            `UPDATE expenses
             SET title = $1,
                 amount = $2,
                 transaction_type = $3,
                 category = $4,
                 expense_date = COALESCE($5::date, expense_date),
                 notes = $6
             WHERE expense_id = $7 AND user_id = $8
             RETURNING *`,
            [
                title.trim(),
                Number(amount),
                transaction_type,
                category.trim(),
                expense_date || null,
                notes || null,
                id,
                req.user.user_id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Transaction not found."
            });
        }

        res.status(200).json({
            message: "Transaction updated successfully!",
            transaction: result.rows[0]
        });

    } catch (error) {
        console.error("Update transaction error:", error.message);

        res.status(500).json({
            message: "Unable to update transaction."
        });
    }
};


// 4. Delete a transaction
const deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM expenses
             WHERE expense_id = $1 AND user_id = $2
             RETURNING *`,
            [id, req.user.user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Transaction not found."
            });
        }

        res.status(200).json({
            message: "Transaction deleted successfully!"
        });

    } catch (error) {
        console.error("Delete transaction error:", error.message);

        res.status(500).json({
            message: "Unable to delete transaction."
        });
    }
};


module.exports = {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense
};
