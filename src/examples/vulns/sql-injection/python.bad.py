def find_user(db, name):
    query = f"SELECT id, name FROM users WHERE name = '{name}'"
    return db.execute(query).fetchall()

# name = "' OR '1'='1" returns every user
