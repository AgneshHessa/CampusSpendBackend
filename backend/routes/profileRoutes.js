
const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");

const {
    getProfile,
    updateProfile,
    deleteAccount
} = require("../controllers/profileController");

// Protect all profile routes
router.use(requireAuth);

// Retrieve student profile
router.get("/", getProfile);

// Update student profile
router.put("/", updateProfile);

// Delete student account
router.delete("/account", deleteAccount);

module.exports = router;
