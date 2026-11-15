-- 1. Register a new student
INSERT INTO users (full_name, email, password_hash)
VALUES ($1, $2, $3)
RETURNING user_id, full_name, email, created_at;


-- 2. Find a student by email (for login)
SELECT user_id, full_name, email, password_hash
FROM users
WHERE email = $1;


-- 3. Get student details
SELECT user_id, full_name, email, created_at
FROM users
WHERE user_id = $1;


-- 4. Update student name
UPDATE users
SET full_name = $1
WHERE user_id = $2;


-- 5. Delete student account
DELETE FROM users
WHERE user_id = $1;