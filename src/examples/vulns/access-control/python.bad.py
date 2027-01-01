def get_order(db, order_id, current_user):
    return db.execute(
        "SELECT id, total FROM orders WHERE id = ?", (order_id,)
    ).fetchone()

# change /orders/41 to /orders/42 and read someone else's order
