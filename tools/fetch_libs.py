"""Download the libraries that a few code examples need, and refuse any file that is not exactly the expected one.

    python tools/fetch_libs.py FOLDER     # then set HUB_LIBS=FOLDER for tools/check_examples.py

The page itself uses none of them. Rust's crates are pinned separately, in tools/example-libs/Cargo.lock,
and pytest in tools/example-libs/requirements.txt.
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
    "junit.jar": (MAVEN + "org/junit/platform/junit-platform-console-standalone/6.1.3/junit-platform-console-standalone-6.1.3.jar", "e62b96ac475dbcde8599ea905d088f65d90778f86e259b856a49fa5c4ea256ec"),
    # PHPUnit 13 needs a newer PHP than the 8.3 of GitHub's Ubuntu 24.04; the example is the same for both
    "phpunit.phar": ("https://phar.phpunit.de/phpunit-12.5.52.phar", "84b85f6af1951776b2124528dcac4f6173b914114c006923fe5a3052d1ab0e1a"),
    "doctest/doctest.h": ("https://raw.githubusercontent.com/doctest/doctest/v2.5.3/doctest/doctest.h", "cfd518a3ef90f67e1f3ba514df23fb3627437de1a2feeba78cf5062a40021421"),
    "nlohmann/json.hpp": ("https://raw.githubusercontent.com/nlohmann/json/v3.12.0/single_include/nlohmann/json.hpp", "aaf127c04cb31c406e5b04a63f1ae89369fccde6d8fa7cdda1ed4f32dfc5de63"),
    "httplib.h": ("https://raw.githubusercontent.com/yhirose/cpp-httplib/v0.73.0/httplib.h", "e319edbd4013038d77ed4ed682f82f9c143a656da5cd06cd7546495da76a6363"),
}

PAUSES = (5, 15, 30)   # seconds before each new attempt


def download(address, pauses=PAUSES):
    """The file at the address. A busy server (429, 5xx) or a lost connection gets a few more attempts."""
    request = urllib.request.Request(address, headers={"User-Agent": "fetch_libs.py"})   # phar.phpunit.de refuses requests without a name
    for pause in (*pauses, None):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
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
