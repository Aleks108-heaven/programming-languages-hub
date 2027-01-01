-- Read the row together with its version
SELECT id, stock, version FROM products WHERE id = 7;   -- stock 5, version 12

-- Write only if nobody changed it in the meantime
UPDATE products
SET stock = 4, version = version + 1
WHERE id = 7 AND version = 12;

-- 0 rows updated -> another request won: reload and retry, or report a conflict
