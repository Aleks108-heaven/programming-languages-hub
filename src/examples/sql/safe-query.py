# UNSAFE: user input becomes part of the SQL text (SQL injection)
# cur.execute(f"SELECT * FROM customers WHERE name = '{name}'")

# SAFE: the driver sends the value separately from the SQL
cur.execute("SELECT * FROM customers WHERE name = %s", (name,))
row = cur.fetchone()
