CREATE INDEX idx_orders_customer ON orders (customer_id);

-- PostgreSQL: runs the query and shows the real plan and timings
EXPLAIN ANALYZE
SELECT * FROM orders WHERE customer_id = 42;
