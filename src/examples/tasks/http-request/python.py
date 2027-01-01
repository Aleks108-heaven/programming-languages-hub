import os
from urllib.error import HTTPError
from urllib.request import urlopen

API_URL = os.environ.get("API_URL", "http://localhost:8000")


def get_text(path):
    try:
        with urlopen(API_URL + path, timeout=5) as response:
            return response.read().decode()
    except HTTPError as error:  # 404, 500 and so on
        return f"status {error.code}"


print(get_text("/greeting"))  # hello
print(get_text("/missing"))  # status 404
