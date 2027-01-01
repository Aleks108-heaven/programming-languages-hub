name = "x' OR '1'='1"                       # attacker-controlled input
rows = db.execute(f"SELECT * FROM users WHERE name = '{name}'").fetchall()   # the quote ends the string: every row comes back
