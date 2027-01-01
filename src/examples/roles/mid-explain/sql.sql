EXPLAIN ANALYZE
SELECT * FROM orders
WHERE customer_id = 42
ORDER BY created_at DESC
LIMIT 20;
-- Before: Seq Scan on orders ...        reads the whole table

CREATE INDEX idx_orders_customer_created
    ON orders (customer_id, created_at DESC);
-- After:  Index Scan using idx_orders_customer_created ...   reads ~20 rows
