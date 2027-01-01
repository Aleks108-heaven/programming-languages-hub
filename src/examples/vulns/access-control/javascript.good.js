export function getOrder(db, orderId, currentUser) {
  const order = db
    .prepare("SELECT id, total FROM orders WHERE id = ? AND owner_id = ?")
    .get(orderId, currentUser.id); // the id comes from the session, not the request
  if (!order) throw new Error("order not found");
  return order;
}
