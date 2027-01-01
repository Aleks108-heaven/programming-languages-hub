from urllib.parse import urlsplit

import requests

ALLOWED_HOSTS = {"images.example.com"}

def fetch_avatar(url):
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.hostname not in ALLOWED_HOSTS:
        raise ValueError("host not allowed")
    # a redirect could leave the allowlist, so do not follow it
    response = requests.get(url, timeout=5, allow_redirects=False)
    response.raise_for_status()
    return response.content
