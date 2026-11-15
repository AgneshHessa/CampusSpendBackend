
-- =====================================
-- 1. ADD A NEW SAVINGS GOAL
-- =====================================

INSERT INTO savings_goals (
    user_id,
    goal_name,
    target_amount,
    saved_amount,
    target_date
)
VALUES ($1, $2, $3, $4, $5)
RETURNING *;


-- =====================================
-- 2. DISPLAY ALL SAVINGS GOALS
-- =====================================

SELECT *
FROM savings_goals
WHERE user_id = $1
ORDER BY created_at DESC;


-- =====================================
-- 3. DISPLAY ONE SAVINGS GOAL
-- =====================================

SELECT *
FROM savings_goals
WHERE goal_id = $1
AND user_id = $2;


-- =====================================
-- 4. UPDATE SAVINGS GOAL DETAILS
-- =====================================

UPDATE savings_goals
SET
    goal_name = $1,
    target_amount = $2,
    target_date = $3
WHERE goal_id = $4
AND user_id = $5
RETURNING *;


-- =====================================
-- 5. UPDATE SAVED AMOUNT
-- =====================================

UPDATE savings_goals
SET saved_amount = $1
WHERE goal_id = $2
AND user_id = $3
RETURNING *;


-- =====================================
-- 6. DELETE SAVINGS GOAL
-- =====================================

DELETE FROM savings_goals
WHERE goal_id = $1
AND user_id = $2
RETURNING *;


-- =====================================
-- 7. CALCULATE SAVINGS PROGRESS
-- =====================================

SELECT
    goal_id,
    goal_name,
    target_amount,
    saved_amount,
    target_amount - saved_amount AS remaining_amount,
    ROUND(
        (saved_amount / NULLIF(target_amount, 0)) * 100,
        2
    ) AS progress_percentage
FROM savings_goals
WHERE user_id = $1;
