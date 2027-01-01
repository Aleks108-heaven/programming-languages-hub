import json


def summary(text):
    try:
        user = json.loads(text)
    except json.JSONDecodeError:
        return "not valid JSON"
    return f"{user['name']} {user['age']} {', '.join(user['tags'])}"


print(summary('{"name": "Ann", "age": 30, "tags": ["qa", "go"]}'))  # Ann 30 qa, go
print(summary("{oops"))  # not valid JSON
