def get_order(db, order_id, current_user)
  db.execute("SELECT id, total FROM orders WHERE id = ?", [order_id]).first
end
