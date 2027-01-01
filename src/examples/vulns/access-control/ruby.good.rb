def get_order(db, order_id, current_user)
  # the user comes from the session, not the request
  order = db.execute("SELECT id, total FROM orders WHERE id = ? AND owner_id = ?",
                     [order_id, current_user[:id]]).first
  order or raise KeyError, "order not found"
end
