
const express = require("express");
const router = express.Router();

const { rateLimit } = require("express-rate-limit");

const {
    registerUser,
    loginUser,
    requestPasswordReset,
    resetPassword
} = require("../controllers/authController");

// Limit repeated login attempts
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});

// Limit repeated registration attempts
const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many registration attempts. Please try again later."
    }
});
// Limit password reset email requests
const forgotPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many password reset requests. Please try again later."
    }
});

// Limit password reset attempts
const resetPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many reset attempts. Please try again later."
    }
});

// Registration
router.post("/register", registerLimiter, registerUser);

// Login with rate limiting
router.post("/login", loginLimiter, loginUser);

// Password recovery
router.post(
    "/forgot-password",
    forgotPasswordLimiter,
    requestPasswordReset
);

router.post(
    "/reset-password",
    resetPasswordLimiter,
    resetPassword
);

// Logout
router.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error("Logout error:", error.message);

            return res.status(500).json({
                message: "Unable to log out."
            });
        }

        res.clearCookie("campusspend.sid");

        return res.status(200).json({
            message: "Logged out successfully!"
        });
    });
});

module.exports = router;
