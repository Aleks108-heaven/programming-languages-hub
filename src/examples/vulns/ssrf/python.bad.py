import requests

def fetch_avatar(url):
    return requests.get(url).content

# url = "http://169.254.169.254/..." reaches the cloud metadata service
