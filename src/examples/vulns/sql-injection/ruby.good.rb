def find_user(db, name)
  db.execute("SELECT id, name FROM users WHERE name = ?", [name])
end
