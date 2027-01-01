export function getOrder(db, orderId, currentUser) {
  return db.prepare("SELECT id, total FROM orders WHERE id = ?").get(orderId);
}
