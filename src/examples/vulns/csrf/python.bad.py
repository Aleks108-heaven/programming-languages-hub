def change_email(session, form, users):
    user_id = session["user_id"]  # the browser sends the cookie by itself
    users[user_id]["email"] = form["email"]
