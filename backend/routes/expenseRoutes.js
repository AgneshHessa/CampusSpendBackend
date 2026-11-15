
const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");

const {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense
} = require("../controllers/expenseController");

// All expense routes require student login
router.use(requireAuth);

// Add transaction
router.post("/", addExpense);

// Get all transactions
router.get("/", getExpenses);

// Update transaction
router.put("/:id", updateExpense);

// Delete transaction
router.delete("/:id", deleteExpense);

module.exports = router;
