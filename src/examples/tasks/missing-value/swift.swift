let emails = ["ann": "ann@example.com"]

func emailDomain(_ user: String) -> Substring? {
    guard let email = emails[user] else { return nil }
    return email.split(separator: "@").last
}

print(emailDomain("ann") ?? "no email") // example.com
print(emailDomain("bob") ?? "no email") // no email
