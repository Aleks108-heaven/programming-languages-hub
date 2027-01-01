BEGIN;

UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;

-- If either statement fails, run ROLLBACK instead:
-- both changes are undone together.
COMMIT;
