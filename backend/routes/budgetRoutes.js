const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");

const {
    setMonthlyBudget,
    getMonthlyBudget
} = require("../controllers/budgetController");

// Protect all budget routes
router.use(requireAuth);

// Save or update monthly budget
router.post("/monthly", setMonthlyBudget);

// Retrieve monthly budget
router.get("/monthly", getMonthlyBudget);

module.exports = router;