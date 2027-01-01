def list_orders(db, user_id, status=None, sort=None):
    query = "SELECT id, status, total FROM orders WHERE owner_id = ?"
    values = [user_id]
    if status:
        query += " AND status = ?"
        values.append(status)
    if sort:
        query += f" ORDER BY {sort}"  # [bug]
    return db.execute(query, values).fetchall()
