import os


def headers():
    key = os.environ["API_KEY"]  # KeyError at once if it is missing
    return {"Authorization": f"Bearer {key}"}
