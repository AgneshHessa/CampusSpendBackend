
-- =====================================
-- 1. ADD A NEW TRANSACTION
-- =====================================

INSERT INTO expenses (
    user_id,
    title,
    amount,
    transaction_type,
    category,
    expense_date,
    notes
)
VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING *;


-- =====================================
-- 2. DISPLAY ALL TRANSACTIONS
-- =====================================

SELECT *
FROM expenses
WHERE user_id = $1
ORDER BY expense_date DESC;


-- =====================================
-- 3. DISPLAY ONE TRANSACTION
-- =====================================

SELECT *
FROM expenses
WHERE expense_id = $1
AND user_id = $2;


-- =====================================
-- 4. UPDATE A TRANSACTION
-- =====================================

UPDATE expenses
SET
    title = $1,
    amount = $2,
    transaction_type = $3,
    category = $4,
    expense_date = $5,
    notes = $6
WHERE expense_id = $7
AND user_id = $8
RETURNING *;


-- =====================================
-- 5. DELETE A TRANSACTION
-- =====================================

DELETE FROM expenses
WHERE expense_id = $1
AND user_id = $2
RETURNING *;


-- =====================================
-- 6. DISPLAY TOTAL EXPENSES
-- =====================================

SELECT COALESCE(SUM(amount), 0) AS total_expenses
FROM expenses
WHERE user_id = $1
AND transaction_type = 'expense';


-- =====================================
-- 7. DISPLAY TOTAL INCOME
-- =====================================

SELECT COALESCE(SUM(amount), 0) AS total_income
FROM expenses
WHERE user_id = $1
AND transaction_type = 'income';
