INSERT INTO users (full_name, email, password_hash)
VALUES (
    'Test Student',
    'test_student_01@example.com',
    'temporary_hash'
)
RETURNING user_id, full_name, email;