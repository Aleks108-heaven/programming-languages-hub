import hmac


def change_email(session, form, users):
    # the token was created at login and put into our own form
    if not hmac.compare_digest(session["csrf_token"], form.get("csrf_token", "")):
        raise PermissionError("request from another site")
    users[session["user_id"]]["email"] = form["email"]
