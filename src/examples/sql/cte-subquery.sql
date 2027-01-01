WITH spend AS (
    SELECT customer_id, SUM(total) AS spent
    FROM orders
    WHERE created_at >= '2026-01-01'
    GROUP BY customer_id
)
SELECT c.name, s.spent
FROM spend s
JOIN customers c ON c.id = s.customer_id
WHERE s.spent > (SELECT AVG(spent) FROM spend)
ORDER BY s.spent DESC;
