emails = {"ann": "ann@example.com"}

def email_domain(user: str) -> str | None:
    email = emails.get(user)  # None when the key is missing
    return email.split("@")[1] if email is not None else None

print(email_domain("ann") or "no email")  # example.com
print(email_domain("bob") or "no email")  # no email
