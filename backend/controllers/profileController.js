const pool = require("../db");

// 1. Get student profile
const getProfile = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                u.user_id,
                u.full_name,
                u.email,
                p.college,
                p.course,
                p.currency,
                p.budget_reminder,
                p.savings_reminder,
                p.updated_at
             FROM users u
             LEFT JOIN profiles p ON u.user_id = p.user_id
             WHERE u.user_id = $1`,
            [req.user.user_id]
        );

        res.status(200).json({
            message: "Profile retrieved successfully!",
            profile: result.rows[0]
        });

    } catch (error) {
        console.error("Get profile error:", error.message);
        res.status(500).json({
            message: "Unable to retrieve profile."
        });
    }
};

// 2. Update student profile

const updateProfile = async (req, res) => {
    try {
        const {
            full_name,
            email,
            college,
            course,
            currency,
            budget_reminder,
            savings_reminder
        } = req.body;

        // 1. Validate full name
        if (
            typeof full_name !== "string" ||
            full_name.trim().length < 2 ||
            full_name.trim().length > 100
        ) {
            return res.status(400).json({
                message: "Name must contain 2 to 100 characters."
            });
        }

        // 2. Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            typeof email !== "string" ||
            email.length > 254 ||
            !emailRegex.test(email.trim())
        ) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        // 3. Validate college
        if (
            college !== undefined &&
            (typeof college !== "string" || college.length > 150)
        ) {
            return res.status(400).json({
                message: "College name must not exceed 150 characters."
            });
        }

        // 4. Validate course
        if (
            course !== undefined &&
            (typeof course !== "string" || course.length > 100)
        ) {
            return res.status(400).json({
                message: "Course must not exceed 100 characters."
            });
        }

        // 5. Validate currency
        const allowedCurrencies = ["INR", "USD", "EUR", "GBP"];

        if (
            currency !== undefined &&
            !allowedCurrencies.includes(currency)
        ) {
            return res.status(400).json({
                message: "Invalid currency."
            });
        }

        // 6. Validate reminders
        if (
            budget_reminder !== undefined &&
            typeof budget_reminder !== "boolean"
        ) {
            return res.status(400).json({
                message: "Invalid budget reminder value."
            });
        }

        if (
            savings_reminder !== undefined &&
            typeof savings_reminder !== "boolean"
        ) {
            return res.status(400).json({
                message: "Invalid savings reminder value."
            });
        }

        const userId = req.user.user_id;
        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            // Update name and email
            await client.query(
                `UPDATE users
                 SET full_name = $1,
                     email = $2
                 WHERE user_id = $3`,
                [full_name.trim(), email.trim(), userId]
            );

            // Insert or update profile details
            await client.query(
                `INSERT INTO profiles (
                    user_id,
                    college,
                    course,
                    currency,
                    budget_reminder,
                    savings_reminder
                )
                VALUES ($1, $2, $3, $4, $5, $6)
                ON CONFLICT (user_id)
                DO UPDATE SET
                    college = EXCLUDED.college,
                    course = EXCLUDED.course,
                    currency = EXCLUDED.currency,
                    budget_reminder = EXCLUDED.budget_reminder,
                    savings_reminder = EXCLUDED.savings_reminder,
                    updated_at = CURRENT_TIMESTAMP`,
                [
                    userId,
                    college?.trim() || null,
                    course?.trim() || null,
                    currency || "INR",
                    budget_reminder ?? false,
                    savings_reminder ?? false
                ]
            );

            await client.query("COMMIT");

            res.status(200).json({
                message: "Profile updated successfully!"
            });

        } catch (error) {
            await client.query("ROLLBACK").catch(() => {});
            throw error;

        } finally {
            client.release();
        }

    } catch (error) {
        console.error("Update profile error:", error.message);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "This email is already registered."
            });
        }

        res.status(500).json({
            message: "Unable to update profile."
        });
    }
};


// =====================================
// 3. DELETE STUDENT ACCOUNT
// =====================================

const deleteAccount = async (req, res) => {
    let client;

    try {
        const userId = req.user.user_id;
        client = await pool.connect();

        await client.query("BEGIN");

        // Delete the user's account.
        // Foreign-key CASCADE constraints should remove
        // dependent records where configured.
        const result = await client.query(
            `DELETE FROM users
             WHERE user_id = $1
             RETURNING user_id`,
            [userId]
        );

        if (result.rowCount === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                message: "Account not found."
            });
        }

        await client.query("COMMIT");

        // Destroy the logged-in session
        req.session.destroy((error) => {
            if (error) {
                console.error("Session destruction error:", error);

                return res.status(500).json({
                    message: "Account deleted, but session cleanup failed. Please log in again."
                });
            }

            res.clearCookie("campusspend.sid");

            return res.status(200).json({
                message: "Account deleted successfully."
            });
        });

    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});

        console.error("Delete account error:", error);

        return res.status(500).json({
            message: "Unable to delete account. Please try again."
        });

    } finally {
        client.release();
    }
};


module.exports = {
    getProfile,
    updateProfile,
    deleteAccount
};