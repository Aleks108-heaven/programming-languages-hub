from pathlib import Path

UPLOADS = Path("/srv/uploads")

def read_upload(name):
    return (UPLOADS / name).read_bytes()

# name = "../../etc/passwd" leaves the folder
