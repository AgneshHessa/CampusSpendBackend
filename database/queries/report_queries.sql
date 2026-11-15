
-- =====================================
-- 1. TOTAL INCOME
-- =====================================

SELECT COALESCE(SUM(amount), 0) AS total_income
FROM expenses
WHERE user_id = $1
AND transaction_type = 'income'
AND expense_date >= $2
AND expense_date < $3;


-- =====================================
-- 2. TOTAL EXPENSES
-- =====================================

SELECT COALESCE(SUM(amount), 0) AS total_expenses
FROM expenses
WHERE user_id = $1
AND transaction_type = 'expense'
AND expense_date >= $2
AND expense_date < $3;


-- =====================================
-- 3. REMAINING BALANCE
-- =====================================

SELECT
    COALESCE(SUM(
        CASE
            WHEN transaction_type = 'income' THEN amount
            WHEN transaction_type = 'expense' THEN -amount
            ELSE 0
        END
    ), 0) AS remaining_balance
FROM expenses
WHERE user_id = $1
AND expense_date >= $2
AND expense_date < $3;


-- =====================================
-- 4. CATEGORY-WISE EXPENSES
-- =====================================

SELECT
    category,
    COALESCE(SUM(amount), 0) AS total_spent
FROM expenses
WHERE user_id = $1
AND transaction_type = 'expense'
AND expense_date >= $2
AND expense_date < $3
GROUP BY category
ORDER BY total_spent DESC;


-- =====================================
-- 5. MONTHLY INCOME AND EXPENSE SUMMARY
-- =====================================

SELECT
    DATE_TRUNC('month', expense_date)::DATE AS month,
    COALESCE(SUM(
        CASE
            WHEN transaction_type = 'income' THEN amount
            ELSE 0
        END
    ), 0) AS total_income,
    COALESCE(SUM(
        CASE
            WHEN transaction_type = 'expense' THEN amount
            ELSE 0
        END
    ), 0) AS total_expenses
FROM expenses
WHERE user_id = $1
GROUP BY DATE_TRUNC('month', expense_date)
ORDER BY month DESC;


-- =====================================
-- 6. RECENT TRANSACTIONS
-- =====================================

SELECT *
FROM expenses
WHERE user_id = $1
ORDER BY expense_date DESC, created_at DESC
LIMIT 10;
