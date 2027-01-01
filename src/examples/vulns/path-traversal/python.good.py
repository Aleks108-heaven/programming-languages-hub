from pathlib import Path

UPLOADS = Path("/srv/uploads").resolve()

def read_upload(name):
    path = (UPLOADS / name).resolve()  # follows ".." and symlinks
    if not path.is_relative_to(UPLOADS):
        raise PermissionError("outside the uploads folder")
    return path.read_bytes()
