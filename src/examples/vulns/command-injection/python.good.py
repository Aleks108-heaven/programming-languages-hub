import subprocess

def count_lines(filename):
    # a list of arguments, no shell; "--" ends the options
    return subprocess.run(["wc", "-l", "--", filename],
                          capture_output=True, text=True, timeout=5, check=True).stdout
