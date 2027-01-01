export function findUser(db, name) {
  const query = `SELECT id, name FROM users WHERE name = '${name}'`;
  return db.prepare(query).all();
}
