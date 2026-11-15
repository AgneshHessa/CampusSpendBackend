const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");

const {
    setCategoryBudget,
    getCategoryBudgets,
    deleteCategoryBudget
} = require("../controllers/categoryBudgetController");

router.post("/category", requireAuth, setCategoryBudget);
router.get("/category", requireAuth, getCategoryBudgets);
router.delete("/category/:id", requireAuth, deleteCategoryBudget);

module.exports = router;