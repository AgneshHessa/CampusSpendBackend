
-- 1. Create a student profile
INSERT INTO profiles (
    user_id,
    college,
    course,
    currency
)
VALUES ($1, $2, $3, $4);


-- 2. Display student profile
SELECT
    u.user_id,
    u.full_name,
    u.email,
    p.college,
    p.course,
    p.currency,
    p.budget_reminder,
    p.savings_reminder
FROM users u
LEFT JOIN profiles p
    ON u.user_id = p.user_id
WHERE u.user_id = $1;


-- 3. Update student profile
UPDATE profiles
SET
    college = $1,
    course = $2,
    currency = $3,
    budget_reminder = $4,
    savings_reminder = $5,
    updated_at = CURRENT_TIMESTAMP
WHERE user_id = $6;


-- 4. Update student name
UPDATE users
SET full_name = $1
WHERE user_id = $2;


-- 5. Update email
UPDATE users
SET email = $1
WHERE user_id = $2;


-- 6. Delete student profile
DELETE FROM profiles
WHERE user_id = $1;
