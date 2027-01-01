"""Build index.html and serve it locally.

    python serve.py                # build, then serve on http://127.0.0.1:8000/
    python serve.py --port 9000    # use another port
    python serve.py --no-build     # serve without rebuilding
    python serve.py --no-open      # do not open a browser tab

The server listens on 127.0.0.1 only, so other machines cannot reach it, and it serves nothing but the app page.
Press Ctrl+C to stop it.
"""
import argparse
import html
import http.server
import re
import subprocess
import sys
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PAGE = ROOT / "index.html"


def page_headers(page):
    """The page carries its own hash-based policy; a header can add the one rule that a <meta> tag may not set."""
    policy = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)">', page[:4000])
    if not policy:
        raise SystemExit("index.html has no Content-Security-Policy. Run 'python build.py' first.")
    return {"Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": html.unescape(policy[1]) + "; frame-ancestors 'none'", "Referrer-Policy": "no-referrer"}


class Handler(http.server.BaseHTTPRequestHandler):
    server_version, sys_version = "hub", ""   # do not announce the Python version

    def do_GET(self):
        if re.split(r"[?#]", self.path)[0] not in ("/", "/index.html"):   # no source files, no folders, no .git
            self.send_error(404)
            return
        page = PAGE.read_text(encoding="utf-8")   # read every time, so a rebuild shows up on reload
        body = page.encode()
        self.send_response(200)
        for name, value in page_headers(page).items():
            self.send_header(name, value)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command == "GET":
            self.wfile.write(body)

    do_HEAD = do_GET


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--port", type=int, default=8000)
    ap.add_argument("--no-build", action="store_true")
    ap.add_argument("--no-open", action="store_true")
    args = ap.parse_args()

    if not args.no_build:
        subprocess.run([sys.executable, str(ROOT / "build.py")], check=True)
    page_headers(PAGE.read_text(encoding="utf-8"))   # fail before opening a browser if the page is not usable
    with http.server.ThreadingHTTPServer(("127.0.0.1", args.port), Handler) as httpd:
        url = f"http://127.0.0.1:{httpd.server_port}/"
        print(f"Serving {ROOT.name} at {url}  (Ctrl+C to stop)")
        if not args.no_open:
            webbrowser.open(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nStopped.")


if __name__ == "__main__":
    main()
