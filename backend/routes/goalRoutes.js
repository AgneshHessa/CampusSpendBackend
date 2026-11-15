const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");

const {
    createGoal,
    getGoals,
    updateGoal,
    deleteGoal
} = require("../controllers/goalController");

// Protect all savings goal routes
router.use(requireAuth);

// Create a savings goal
router.post("/", createGoal);

// Get all savings goals
router.get("/", getGoals);

// Update savings progress
router.put("/:id", updateGoal);

// Delete a savings goal
router.delete("/:id", deleteGoal);

module.exports = router;