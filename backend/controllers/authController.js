
const pool = require("../db");
const argon2 = require("argon2");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

// Register a new student
const registerUser = async (req, res) => {
    try {
        const { full_name, email, password } = req.body;

// Check required fields and their data types.
if (
    typeof full_name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
) {
    return res.status(400).json({
        message: "Please provide valid registration details."
    });
}

// Validate full name.
const normalizedName = full_name.trim();

if (normalizedName.length < 2 || normalizedName.length > 100) {
    return res.status(400).json({
        message: "Name must be between 2 and 100 characters."
    });
}

// Validate email.
const normalizedEmail = email.trim().toLowerCase();

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (
    normalizedEmail.length > 254 ||
    !emailRegex.test(normalizedEmail)
) {
    return res.status(400).json({
        message: "Please enter a valid email address."
    });
}

// Validate password length.
if (password.length < 12 || password.length > 128) {
    return res.status(400).json({
        message: "Password must be between 12 and 128 characters."
    });
}

        const existingUser = await pool.query(
            "SELECT user_id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "This email is already registered."
            });
        }

        const passwordHash = await argon2.hash(password, {
            type: argon2.argon2id
        });

        const result = await pool.query(
            `INSERT INTO users (full_name, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING user_id, full_name, email, created_at`,
            [normalizedName, normalizedEmail, passwordHash]
        );

        res.status(201).json({
            message: "Registration successful!",
            user: result.rows[0]
        });

    } catch (error) {
    console.error("Registration error:", error.message);

        // Handle duplicate email errors
        if (error.code === "23505") {
            return res.status(409).json({
                message: "This email is already registered."
            });
        }

        return res.status(500).json({
            message: "Registration failed. Please try again."
        });
    }
};

// Login an existing student
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

// Validate input types.
if (
    typeof email !== "string" ||
    typeof password !== "string"
) {
    return res.status(400).json({
        message: "Please provide a valid email and password."
    });
}

// Validate email.
const normalizedEmail = email.trim().toLowerCase();

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (
    normalizedEmail.length > 254 ||
    !emailRegex.test(normalizedEmail)
) {
    return res.status(400).json({
        message: "Please enter a valid email address."
    });
}

// Validate password length.
if (password.length < 12 || password.length > 128) {
    return res.status(400).json({
        message: "Invalid email or password."
    });
}
        const result = await pool.query(
            `SELECT user_id, full_name, email, password_hash
             FROM users
             WHERE email = $1`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const user = result.rows[0];

        const passwordMatches = await argon2.verify(
            user.password_hash,
            password
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Regenerate session after successful login
        req.session.regenerate((error) => {
            if (error) {
                console.error("Session error:", error.message);

                return res.status(500).json({
                    message: "Unable to create login session."
                });
            }

            req.session.user = {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email
            };

            req.session.save((saveError) => {
                if (saveError) {
                    console.error("Session save error:", saveError.message);

                    return res.status(500).json({
                        message: "Unable to save login session."
                    });
                }

                res.status(200).json({
                    message: "Login successful!",
                    user: req.session.user
                });
            });
        });

    } catch (error) {
        console.error("Login error:", error.message);

        res.status(500).json({
            message: "Login failed. Please try again."
        });
    }
};

// Request a password reset
const requestPasswordReset = async (req, res) => {
    try {
        const { email } = req.body;

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                message: "Please provide a valid email address."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            normalizedEmail.length > 254 ||
            !emailRegex.test(normalizedEmail)
        ) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        // Check SMTP configuration before generating a reset token.
        const requiredSMTP = [
            "SMTP_HOST",
            "SMTP_PORT",
            "SMTP_USER",
            "SMTP_PASS"
        ];

        const missingSMTP = requiredSMTP.filter(
            key => !process.env[key]
        );

        if (missingSMTP.length > 0) {
            console.error("Missing SMTP configuration:", missingSMTP);

            return res.status(503).json({
                message: "Password reset email service is not configured."
            });
        }

        const smtpPort = Number(process.env.SMTP_PORT);

        if (!Number.isInteger(smtpPort) || smtpPort <= 0) {
            console.error("Invalid SMTP_PORT configuration.");

            return res.status(503).json({
                message: "Password reset email service is unavailable."
            });
        }

        const result = await pool.query(
            "SELECT user_id, email FROM users WHERE email = $1",
            [normalizedEmail]
        );

        const message =
            "If an account exists with this email, a reset link will be sent.";

        if (result.rows.length === 0) {
            return res.status(200).json({ message });
        }

        const user = result.rows[0];

        // Generate a secure random token.
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Store only the SHA-256 hash in the database.
        const tokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Invalidate previous unused tokens.
        await pool.query(
            `UPDATE password_reset_tokens
             SET used_at = CURRENT_TIMESTAMP
             WHERE user_id = $1 AND used_at IS NULL`,
            [user.user_id]
        );

        // Create a token that expires in 15 minutes.
        await pool.query(
            `INSERT INTO password_reset_tokens
             (user_id, token_hash, expires_at)
             VALUES ($1, $2, NOW() + INTERVAL '15 minutes')`,
            [user.user_id, tokenHash]
        );

        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: smtpPort,
            secure: process.env.SMTP_SECURE
                ? process.env.SMTP_SECURE === "true"
                : smtpPort === 465,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            },
            connectionTimeout: 15000,
            greetingTimeout: 15000,
            socketTimeout: 20000
        });

        const frontendURL = (
            process.env.FRONTEND_URL ||
            "https://campus-spend-frontend.vercel.app"
        ).replace(/\/+$/, "");

        const resetLink =
            `${frontendURL}/reset-password.html?token=${resetToken}`;

        try {
            await transporter.sendMail({
                from: process.env.SMTP_FROM || process.env.SMTP_USER,
                to: user.email,
                subject: "CampusSpend Password Reset",
                text:
                    `You requested a password reset.\n\n` +
                    `Open this link within 15 minutes:\n\n` +
                    `${resetLink}\n\n` +
                    `If you did not request this, ignore this email.`
            });

        } catch (emailError) {
            // Remove the token if email delivery fails.
            await pool.query(
                `DELETE FROM password_reset_tokens
                 WHERE token_hash = $1 AND used_at IS NULL`,
                [tokenHash]
            );

            console.error("SMTP delivery error:", {
                message: emailError.message,
                code: emailError.code,
                responseCode: emailError.responseCode
            });

            return res.status(503).json({
                message: "Unable to send the reset email. Please try again later."
            });
        }

        return res.status(200).json({ message });

    } catch (error) {
        console.error("Password reset request error:", error.message);

        return res.status(500).json({
            message: "Unable to process your request. Please try again."
        });
    }
};

// Reset an existing user's password
const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (
            typeof token !== "string" ||
            typeof newPassword !== "string" ||
            !/^[a-f0-9]{64}$/i.test(token) ||
            !newPassword
        ) {
            return res.status(400).json({
                message: "Invalid reset token or password."
            });
        }

if (newPassword.length < 6 || newPassword.length > 128) {
    return res.status(400).json({
        message: "Password must be between 6 and 128 characters."
    });
}

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const result = await pool.query(
            `SELECT reset_id, user_id
             FROM password_reset_tokens
             WHERE token_hash = $1
               AND used_at IS NULL
               AND expires_at > NOW()`,
            [tokenHash]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                message: "Invalid or expired reset link."
            });
        }

        const resetRecord = result.rows[0];

        const passwordHash = await argon2.hash(newPassword, {
            type: argon2.argon2id
        });

        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            await client.query(
                `UPDATE users
                 SET password_hash = $1
                 WHERE user_id = $2`,
                [passwordHash, resetRecord.user_id]
            );

            const updateToken = await client.query(
                `UPDATE password_reset_tokens
                 SET used_at = CURRENT_TIMESTAMP
                 WHERE reset_id = $1
                   AND used_at IS NULL
                   AND expires_at > NOW()
                 RETURNING reset_id`,
                [resetRecord.reset_id]
            );

            if (updateToken.rows.length === 0) {
                throw new Error("Reset token is no longer valid.");
            }
            // Invalidate all existing sessions for this user
            await client.query(
                `DELETE FROM session
                WHERE sess::json->'user'->>'user_id' = $1`,
                [String(resetRecord.user_id)]
            );
            await client.query("COMMIT");

        } catch (error) {
            await client.query("ROLLBACK");
            throw error;

        } finally {
            client.release();
        }

        return res.status(200).json({
            message: "Password reset successfully. You can now log in."
        });

    } catch (error) {
        console.error("Password reset error:", error.message);

        return res.status(500).json({
            message: "Unable to reset password. Please try again."
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    requestPasswordReset,
    resetPassword
};
