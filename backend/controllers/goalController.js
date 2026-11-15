const pool = require("../db");

// 1. Create a savings goal
const createGoal = async (req, res) => {
    try {
        const {
            goal_name,
            target_amount,
            saved_amount,
            target_date,
            category,
            description
        } = req.body;

        // 1. Validate goal name and target amount
        const numericTarget = Number(target_amount);

        if (
            typeof goal_name !== "string" ||
            !goal_name.trim() ||
            goal_name.trim().length > 150 ||
            target_amount === undefined ||
            target_amount === null ||
            target_amount === "" ||
            !Number.isFinite(numericTarget) ||
            numericTarget <= 0 ||
            numericTarget > 9999999999
        ) {
            return res.status(400).json({
                message: "Please provide a valid goal name and target amount."
            });
        }

        // 2. Validate saved amount
        const saved = saved_amount === undefined || saved_amount === null
            ? 0
            : Number(saved_amount);

        if (
            !Number.isFinite(saved) ||
            saved < 0 ||
            saved > numericTarget
        ) {
            return res.status(400).json({
                message: "Saved amount must be between zero and the target amount."
            });
        }

        // 3. Validate target date
        if (
            target_date !== undefined &&
            target_date !== null &&
            target_date !== ""
        ) {
            if (
                typeof target_date !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(target_date) ||
                !Number.isFinite(Date.parse(target_date)) ||
                new Date(target_date).toISOString().slice(0, 10) !== target_date
            ) {
                return res.status(400).json({
                    message: "Please provide a valid target date."
                });
            }

            const today = new Date();
            const todayString =
                `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

            if (target_date < todayString) {
                return res.status(400).json({
                    message: "Target date cannot be in the past."
                });
            }
        }

        // 4. Validate category
        if (
            category !== undefined &&
            category !== null &&
            (
                typeof category !== "string" ||
                category.trim().length > 50
            )
        ) {
            return res.status(400).json({
                message: "Invalid category."
            });
        }

        // 5. Validate description
        if (
            description !== undefined &&
            description !== null &&
            (
                typeof description !== "string" ||
                description.length > 500
            )
        ) {
            return res.status(400).json({
                message: "Description must not exceed 500 characters."
            });
        }

        // 6. Insert goal into PostgreSQL
        const result = await pool.query(
            `INSERT INTO savings_goals
             (user_id, goal_name, target_amount, saved_amount,
              target_date, category, description)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [
                req.user.user_id,
                goal_name.trim(),
                numericTarget,
                saved,
                target_date || null,
                category?.trim() || "Other",
                description?.trim() || null
            ]
        );

        // 7. Send success response
        res.status(201).json({
            message: "Savings goal created successfully!",
            goal: result.rows[0]
        });

    } catch (error) {
        console.error("Create goal error:", error.message);

        res.status(500).json({
            message: "Unable to create savings goal."
        });
    }
};
// 2. Get all savings goals
const getGoals = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT *
             FROM savings_goals
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [req.user.user_id]
        );

        res.status(200).json({
            message: "Savings goals retrieved successfully!",
            goals: result.rows
        });

    } catch (error) {
        console.error("Get goals error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve savings goals."
        });
    }
};

// 3. Update a savings goal

const updateGoal = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            goal_name,
            target_amount,
            saved_amount,
            target_date,
            category,
            description
        } = req.body;

        // Validate goal ID
        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                message: "Invalid goal ID."
            });
        }

        // Validate goal name
        if (
            typeof goal_name !== "string" ||
            !goal_name.trim() ||
            goal_name.trim().length > 150
        ) {
            return res.status(400).json({
                message: "Please provide a valid goal name."
            });
        }

        // Validate target amount
        const numericTarget = Number(target_amount);
        const numericSaved = Number(saved_amount);

        if (
            target_amount === undefined ||
            target_amount === null ||
            String(target_amount).trim() === "" ||
            !Number.isFinite(numericTarget) ||
            numericTarget <= 0 ||
            numericTarget > 9999999999
        ) {
            return res.status(400).json({
                message: "Target amount must be greater than zero."
            });
        }

        // Validate saved amount
        if (
            saved_amount === undefined ||
            saved_amount === null ||
            String(saved_amount).trim() === "" ||
            !Number.isFinite(numericSaved) ||
            numericSaved < 0 ||
            numericSaved > numericTarget
        ) {
            return res.status(400).json({
                message: "Please provide a valid saved amount."
            });
        }

        // Validate target date
        if (
            target_date !== undefined &&
            target_date !== null &&
            (
                typeof target_date !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(target_date) ||
                !Number.isFinite(Date.parse(target_date)) ||
                new Date(target_date).toISOString().slice(0, 10) !== target_date
            )
        ) {
            return res.status(400).json({
                message: "Please provide a valid target date."
            });
        }

        // Validate category
        if (
            category !== undefined &&
            (
                typeof category !== "string" ||
                category.trim().length > 50
            )
        ) {
            return res.status(400).json({
                message: "Invalid category."
            });
        }

        // Validate description
        if (
            description !== undefined &&
            description !== null &&
            (
                typeof description !== "string" ||
                description.length > 500
            )
        ) {
            return res.status(400).json({
                message: "Description must not exceed 500 characters."
            });
        }

        const result = await pool.query(
            `UPDATE savings_goals
             SET goal_name = $1,
                 target_amount = $2,
                 saved_amount = $3,
                 target_date = $4,
                 category = $5,
                 description = $6
             WHERE goal_id = $7
             AND user_id = $8
             RETURNING *`,
            [
                goal_name.trim(),
                numericTarget,
                numericSaved,
                target_date?.trim() || null,
                category?.trim() || "Other",
                description?.trim() || null,
                id,
                req.user.user_id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Savings goal not found."
            });
        }

        res.status(200).json({
            message: "Savings goal updated successfully!",
            goal: result.rows[0]
        });

    } catch (error) {
        console.error("Update goal error:", error.message);

        res.status(500).json({
            message: "Unable to update savings goal."
        });
    }
};

// 4. Delete a savings goal
const deleteGoal = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate goal ID
        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                message: "Invalid goal ID."
            });
        }

        const result = await pool.query(
            `DELETE FROM savings_goals
             WHERE goal_id = $1
             AND user_id = $2
             RETURNING *`,
            [id, req.user.user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Savings goal not found."
            });
        }

        res.status(200).json({
            message: "Savings goal deleted successfully!"
        });

    } catch (error) {
        console.error("Delete goal error:", error.message);

        res.status(500).json({
            message: "Unable to delete savings goal."
        });
    }
};

module.exports = {
    createGoal,
    getGoals,
    updateGoal,
    deleteGoal
};