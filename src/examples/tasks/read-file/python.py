from pathlib import Path

try:
    print(Path("config.txt").read_text(encoding="utf-8"))
except FileNotFoundError:
    print("config.txt not found")
