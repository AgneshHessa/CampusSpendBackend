const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");

const {
    getProfile,
    updateProfile
} = require("../controllers/profileController");

// Protect all profile routes
router.use(requireAuth);

// Retrieve student profile
router.get("/", getProfile);

// Update student profile
router.put("/", updateProfile);

module.exports = router;