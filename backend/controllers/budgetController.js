const pool = require("../db");

// 1. Set or update monthly budget
const setMonthlyBudget = async (req, res) => {
    try {
        const { month_start, amount } = req.body;

        const numericAmount = Number(amount);

        if (
            !month_start ||
            amount === undefined ||
            amount === null ||
            amount === "" ||
            !Number.isFinite(numericAmount) ||
            numericAmount <= 0
        ) {
            return res.status(400).json({
            message: "Please provide a valid month and budget amount."
        });
}

        const result = await pool.query(
            `INSERT INTO monthly_budgets
             (user_id, month_start, amount)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id, month_start)
             DO UPDATE SET amount = EXCLUDED.amount
             RETURNING *`,
            [req.user.user_id, month_start, numericAmount]
        );

        res.status(200).json({
            message: "Monthly budget saved successfully!",
            budget: result.rows[0]
        });

    } catch (error) {
        console.error("Monthly budget error:", error.message);
        res.status(500).json({
            message: "Unable to save monthly budget."
        });
    }
};

// 2. Get monthly budget
const getMonthlyBudget = async (req, res) => {
    try {
        const { month_start } = req.query;

        if (!month_start) {
            return res.status(400).json({
                message: "Please provide the month_start."
            });
        }

        const result = await pool.query(
            `SELECT *
             FROM monthly_budgets
             WHERE user_id = $1 AND month_start = $2`,
            [req.user.user_id, month_start]
        );

        res.status(200).json({
            budget: result.rows[0] || null
        });

    } catch (error) {
        console.error("Get monthly budget error:", error.message);
        res.status(500).json({
            message: "Unable to retrieve monthly budget."
        });
    }
};

module.exports = {
    setMonthlyBudget,
    getMonthlyBudget
};