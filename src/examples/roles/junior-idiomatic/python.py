# Translated line by line from another language: works, but not idiomatic
result = []
for i in range(len(users)):
    if users[i].active == True:
        result.append(users[i].email.lower())

# Idiomatic Python: one readable comprehension
emails = [u.email.lower() for u in users if u.active]
