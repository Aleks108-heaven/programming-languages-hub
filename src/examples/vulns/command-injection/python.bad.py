import subprocess

def count_lines(filename):
    return subprocess.run(f"wc -l {filename}", shell=True,
                          capture_output=True, text=True).stdout

# filename = "a.txt; cat /etc/passwd" runs a second command
