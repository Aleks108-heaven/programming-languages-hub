def withdraw(db, account_id, amount):
    row = db.execute("SELECT balance FROM accounts WHERE id = ?", (account_id,)).fetchone()
    if row[0] < amount:
        raise ValueError("not enough money")
    # another request can read the same balance here
    db.execute("UPDATE accounts SET balance = ? WHERE id = ?", (row[0] - amount, account_id))
    db.commit()
