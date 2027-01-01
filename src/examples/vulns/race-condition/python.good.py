def withdraw(db, account_id, amount):
    changed = db.execute(
        "UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?",
        (amount, account_id, amount),
    ).rowcount  # one step: check and change together
    db.commit()
    if changed == 0:
        raise ValueError("not enough money")
