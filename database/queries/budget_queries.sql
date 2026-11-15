
-- =====================================
-- 1. SET OR UPDATE MONTHLY BUDGET
-- =====================================

INSERT INTO monthly_budgets (
    user_id,
    month_start,
    amount
)
VALUES ($1, $2, $3)
ON CONFLICT (user_id, month_start)
DO UPDATE SET
    amount = EXCLUDED.amount
RETURNING *;


-- =====================================
-- 2. DISPLAY MONTHLY BUDGET
-- =====================================

SELECT *
FROM monthly_budgets
WHERE user_id = $1
AND month_start = $2;


-- =====================================
-- 3. DISPLAY ALL MONTHLY BUDGETS
-- =====================================

SELECT *
FROM monthly_budgets
WHERE user_id = $1
ORDER BY month_start DESC;


-- =====================================
-- 4. DELETE MONTHLY BUDGET
-- =====================================

DELETE FROM monthly_budgets
WHERE budget_id = $1
AND user_id = $2
RETURNING *;


-- =====================================
-- 5. SET OR UPDATE CATEGORY BUDGET
-- =====================================

INSERT INTO category_budgets (
    user_id,
    month_start,
    category,
    amount
)
VALUES ($1, $2, $3, $4)
ON CONFLICT (user_id, month_start, category)
DO UPDATE SET
    amount = EXCLUDED.amount
RETURNING *;


-- =====================================
-- 6. DISPLAY ALL CATEGORY BUDGETS
-- =====================================

SELECT *
FROM category_budgets
WHERE user_id = $1
AND month_start = $2
ORDER BY category;


-- =====================================
-- 7. DISPLAY ONE CATEGORY BUDGET
-- =====================================

SELECT *
FROM category_budgets
WHERE user_id = $1
AND month_start = $2
AND category = $3;


-- =====================================
-- 8. UPDATE CATEGORY BUDGET
-- =====================================

UPDATE category_budgets
SET amount = $1
WHERE category_budget_id = $2
AND user_id = $3
RETURNING *;


-- =====================================
-- 9. DELETE CATEGORY BUDGET
-- =====================================

DELETE FROM category_budgets
WHERE category_budget_id = $1
AND user_id = $2
RETURNING *;
