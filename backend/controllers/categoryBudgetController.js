const pool = require("../db");

// 1. Add or update a category budget

const setCategoryBudget = async (req, res) => {
    try {
        const { month_start, category, amount } = req.body;

        const numericAmount = Number(amount);

        // Validate month_start
        if (
            typeof month_start !== "string" ||
            !/^\d{4}-\d{2}-01$/.test(month_start) ||
            !Number.isFinite(Date.parse(month_start)) ||
            new Date(month_start).toISOString().slice(0, 10) !== month_start
        ) {
            return res.status(400).json({
                message: "Please provide a valid month in YYYY-MM-01 format."
            });
        }

        // Validate category and amount
        if (
            typeof category !== "string" ||
            !category.trim() ||
            category.trim().length > 100 ||
            amount === undefined ||
            amount === null ||
            amount === "" ||
            !Number.isFinite(numericAmount) ||
            numericAmount <= 0 ||
            numericAmount > 9999999999
        ) {
            return res.status(400).json({
                message: "Please provide a valid category and amount."
            });
        }

        // Insert or update category budget
        const result = await pool.query(
            `INSERT INTO category_budgets
             (user_id, month_start, category, amount)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, month_start, category)
             DO UPDATE SET amount = EXCLUDED.amount
             RETURNING *`,
            [
                req.user.user_id,
                month_start,
                category.trim(),
                numericAmount
            ]
        );

        res.status(200).json({
            message: "Category budget saved successfully!",
            budget: result.rows[0]
        });

    } catch (error) {
        console.error("Category budget error:", error.message);

        res.status(500).json({
            message: "Unable to save category budget."
        });
    }
};

// 2. Get all category budgets for a month
const getCategoryBudgets = async (req, res) => {
    try {
        const { month_start } = req.query;

        // Validate month_start
        if (
            typeof month_start !== "string" ||
            !/^\d{4}-\d{2}-01$/.test(month_start) ||
            !Number.isFinite(Date.parse(month_start)) ||
            new Date(month_start).toISOString().slice(0, 10) !== month_start
        ) {
            return res.status(400).json({
                message: "Please provide a valid month in YYYY-MM-01 format."
            });
        }

        const result = await pool.query(
            `SELECT *
             FROM category_budgets
             WHERE user_id = $1 AND month_start = $2
             ORDER BY category`,
            [req.user.user_id, month_start]
        );

        res.status(200).json({
            message: "Category budgets retrieved successfully!",
            budgets: result.rows
        });

    } catch (error) {
        console.error("Get category budgets error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve category budgets."
        });
    }
};
// 3. Delete a category budget
const deleteCategoryBudget = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate category budget ID
        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                message: "Invalid category budget ID."
            });
        }

        const result = await pool.query(
            `DELETE FROM category_budgets
             WHERE category_budget_id = $1
             AND user_id = $2
             RETURNING *`,
            [id, req.user.user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Category budget not found."
            });
        }

        res.status(200).json({
            message: "Category budget deleted successfully!"
        });

    } catch (error) {
        console.error("Delete category budget error:", error.message);

        res.status(500).json({
            message: "Unable to delete category budget."
        });
    }
};

module.exports = {
    setCategoryBudget,
    getCategoryBudgets,
    deleteCategoryBudget
};