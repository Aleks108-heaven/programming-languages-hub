name = "x' OR '1'='1"
rows = db.execute("SELECT * FROM users WHERE name = ?", (name,)).fetchall()  # the value is data, never SQL: no rows
