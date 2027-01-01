import httpx

response = httpx.get("https://api.example.com/users/42", timeout=5)
if response.status_code == 404:
    print("No such user")
else:
    response.raise_for_status()   # raise on any other 4xx/5xx
    user = response.json()        # JSON text -> Python dict
    print(user["name"])

# The same record, read straight from the database with SQL:
#   SELECT id, name, email FROM users WHERE id = 42;
