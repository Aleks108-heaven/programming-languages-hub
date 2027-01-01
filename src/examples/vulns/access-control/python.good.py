def get_order(db, order_id, current_user):
    order = db.execute(
        "SELECT id, total FROM orders WHERE id = ? AND owner_id = ?",
        (order_id, current_user["id"]),  # the id comes from the session, not the request
    ).fetchone()
    if order is None:
        raise LookupError("order not found")  # the same answer for "missing" and "not yours"
    return order
