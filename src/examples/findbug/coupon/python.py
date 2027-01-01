def redeem(db, code, user_id):
    coupon = db.execute("SELECT used_by FROM coupons WHERE code = ?", (code,)).fetchone()
    if coupon is None or coupon[0] is not None:
        return False
    change = db.execute(
        "UPDATE coupons SET used_by = ? WHERE code = ?",  # [bug]
        (user_id, code),
    )
    db.commit()
    return change.rowcount == 1
