import json

def load_session(data: bytes) -> dict:
    session = json.loads(data)  # data only: dicts, lists, strings, numbers
    if not isinstance(session, dict) or not isinstance(session.get("user_id"), int):
        raise ValueError("unexpected session format")
    return {"user_id": session["user_id"]}
