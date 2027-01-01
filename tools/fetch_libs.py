"""Download the libraries that a few code examples need, and refuse any file that is not exactly the expected one.

    python tools/fetch_libs.py FOLDER     # then set HUB_LIBS=FOLDER for tools/check_examples.py

The page itself uses none of them. Rust's crates are pinned separately, in tools/example-libs/Cargo.lock.
"""
import hashlib
import sys
import time
import urllib.request
from pathlib import Path

MAVEN = "https://repo1.maven.org/maven2/"
LIBS = {   # file: (address, sha256)
    "jackson-databind.jar": (MAVEN + "tools/jackson/core/jackson-databind/3.3.1/jackson-databind-3.3.1.jar", "da2c7a89502cec02cbfaa725a27ea7fe7b3668f01040f1fd8be0de739b7994a0"),
    "jackson-core.jar": (MAVEN + "tools/jackson/core/jackson-core/3.3.1/jackson-core-3.3.1.jar", "8a5fb3771f8ead7123bde52b5cf8d704e2e528547f0a67a1cf12b459971226eb"),
    "jackson-annotations.jar": (MAVEN + "com/fasterxml/jackson/core/jackson-annotations/2.23/jackson-annotations-2.23.jar", "e5b60c3088e0887b290ff9226394354589a1dad583743944b7f5538661056b4c"),
    "kotlinx-serialization-core.jar": (MAVEN + "org/jetbrains/kotlinx/kotlinx-serialization-core-jvm/1.13.0/kotlinx-serialization-core-jvm-1.13.0.jar", "db2eb98f585a408970ce726af9dfbaccbdfe5df498ccd9dba9918d208974302d"),
    "kotlinx-serialization-json.jar": (MAVEN + "org/jetbrains/kotlinx/kotlinx-serialization-json-jvm/1.13.0/kotlinx-serialization-json-jvm-1.13.0.jar", "389b0dd9b4b952db889c160a2478b1cbe54680804f5315756108389dbe9df251"),
    "nlohmann/json.hpp": ("https://raw.githubusercontent.com/nlohmann/json/v3.12.0/single_include/nlohmann/json.hpp", "aaf127c04cb31c406e5b04a63f1ae89369fccde6d8fa7cdda1ed4f32dfc5de63"),
    "httplib.h": ("https://raw.githubusercontent.com/yhirose/cpp-httplib/v0.73.0/httplib.h", "e319edbd4013038d77ed4ed682f82f9c143a656da5cd06cd7546495da76a6363"),
}

PAUSES = (5, 15, 30)   # seconds before each new attempt


def download(address, pauses=PAUSES):
    """The file at the address. A busy server (429, 5xx) or a lost connection gets a few more attempts."""
    for pause in (*pauses, None):
        try:
            with urllib.request.urlopen(address, timeout=60) as response:
                return response.read()
        except OSError as error:   # HTTPError and URLError are OSErrors too
            code = getattr(error, "code", 500)
            if pause is None or (code != 429 and code < 500):
                raise
            print(f"wait {pause} s: {address}: {error}", flush=True)
            time.sleep(pause)


def main(folder):
    for name, (address, expected) in LIBS.items():
        data = download(address)
        found = hashlib.sha256(data).hexdigest()
        if found != expected:
            raise SystemExit(f"{address}: sha256 is {found}, expected {expected}")
        target = Path(folder) / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        print(f"ok   {name}")


if __name__ == "__main__":
    main(sys.argv[1])
