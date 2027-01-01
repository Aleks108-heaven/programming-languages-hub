def find_user(db, name):
    query = "SELECT id, name FROM users WHERE name = ?"
    return db.execute(query, (name,)).fetchall()

# the same input is only an unusual name: no rows
