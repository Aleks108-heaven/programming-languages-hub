"""The build: translations that drift are rejected, the page policy matches the page, and the server serves nothing else.

    python -m unittest tests.test_build
"""
import copy
import http.client
import io
import re
import threading
import unittest
import urllib.error
from http.server import ThreadingHTTPServer
from pathlib import Path
from unittest import mock

import serve
from tools import fetch_libs
from tools.hubbuild import bundle, checks, content, page

EN, UK = content.load_language("en"), content.load_language("uk")
LAYOUT, EXAMPLES, SHARED = content.load_json(content.SRC / "sections.json"), content.load_examples(), content.load_shared()
STANDALONE, PUBLISHED = page.build()


class Translations(unittest.TestCase):
    def errors_after(self, change):
        broken = copy.deepcopy(UK)
        change(broken)
        return checks.check_language(EN, broken, "uk")[1]

    def test_current_translations_pass(self):
        for lang in content.LANGS:
            self.assertEqual(checks.check_language(EN, content.load_language(lang), lang)[1], [], lang)

    def test_drift_is_rejected(self):
        def set_(path, value):
            def change(tr):
                *parents, last = path
                for key in parents:
                    tr = tr[key]
                tr[last] = value
            return change
        breakages = {
            "translated shell command": set_(["data", "terminal", 0, 1], "перевірити"),
            "renamed language": set_(["data", "languages", 0, 0], "Пітон"),
            "missing list item": lambda t: t["data"]["glossary"].pop(),
            "changed correct answer": set_(["data", "exam", 0, 2], 3),
            "changed weakness id": set_(["data", "vulns", 0, "cwe"], "CWE-1"),
            "lost placeholder": set_(["ui", "partOf"], "Частина"),
            "missing interface text": lambda t: t["ui"].pop("close"),
            "extra interface text": set_(["ui", "typo"], "x"),
            "empty text": set_(["data", "vulns", 0, "what"], ""),
            "missing section": lambda t: t["sections"].pop("vulns"),
            "changed element id": set_(["sections", "sql"], UK["sections"]["sql"].replace('id="sqlCode"', 'id="sqlKod"')),
            "changed link": set_(["sections", "compare"], UK["sections"]["compare"].replace("#glossary", "#slovnyk")),
            "extra tag": set_(["sections", "vulns"], UK["sections"]["vulns"] + "<p>x</p>"),
            "broken inline markup": set_(["data", "cwe", 5, 1], "eval"),
        }
        for name, change in breakages.items():
            with self.subTest(name):
                self.assertTrue(self.errors_after(change))

    def test_missing_english_parts_are_rejected(self):
        def after(change):
            en, layout, examples = copy.deepcopy(EN), copy.deepcopy(LAYOUT), copy.deepcopy(EXAMPLES)
            change(en, layout, examples)
            return checks.check_structure(en, layout, examples, SHARED)
        self.assertEqual(after(lambda en, layout, ex: None), [])
        for name, change in {
            "unlisted section": lambda en, layout, ex: layout["parts"][0]["sections"].pop(),
            "example without text": lambda en, layout, ex: en["data"]["vulns"].pop(),
            "text without example": lambda en, layout, ex: ex["tasks"].popitem(),
            "answer out of range": lambda en, layout, ex: en["data"]["exam"][0].__setitem__(2, 9),
            "inline style": lambda en, layout, ex: en["sections"].__setitem__("sql", '<p style="color:red">x</p>'),
            "part without a name": lambda en, layout, ex: en["ui"].pop("partsum_security"),
        }.items():
            with self.subTest(name):
                self.assertTrue(after(change))


class Page(unittest.TestCase):
    def test_committed_page_is_current(self):
        self.assertEqual(content.read(serve.PAGE), STANDALONE, "index.html is out of date: run python build.py")

    def test_policy_has_no_loopholes(self):
        policy = re.search(r'Security-Policy" content="([^"]+)"', STANDALONE)[1]
        self.assertEqual(policy, page.csp(PUBLISHED))
        for weak in ("unsafe", "http:", "https:", "*"):
            self.assertNotIn(weak, policy)

    def test_page_is_self_contained(self):
        markup = re.sub(r"<(script|style)>.*?</\1>", "", STANDALONE, flags=re.S)
        self.assertEqual(re.findall(r'(?:src|href)="(?!#|data:)[^"]*"', markup), [])
        self.assertNotRegex(markup, r"\son\w+=|\sstyle=")
        self.assertNotRegex(bundle.bundle_css(), r"@import|url\((?!data:)")
        self.assertNotRegex(bundle.bundle_js(), r"\beval\(|new Function|document\.write|\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon")

    def test_names_in_one_declaration_are_all_seen(self):
        code = "let a = f(1, x = 2), b = {c: 1, d: 2};\nconst g = (h, i = 1) => h, j = 'k, l = 1';\nexport function m(n, o = 1) {\n  let p = 1, q = 2;\n}\nlet r, s;"
        self.assertEqual(list(bundle.top_level_names(code)), ["a", "b", "g", "j", "m", "r", "s"])

    def test_data_cannot_close_the_script(self):
        self.assertNotIn("<", page.js_blob({"a": "</script><!--<script>", "b": "\u2028"}))
        self.assertEqual(STANDALONE.count("</script>"), 1)


class Workflows(unittest.TestCase):
    def test_one_line_commands_are_valid_yaml(self):
        """In a value without quotes ": " starts a new mapping, and then GitHub runs none of the file's checks."""
        found = 0
        for path in (Path(__file__).parent.parent / ".github" / "workflows").glob("*.yml"):
            for value in re.findall(r"^[ -]*(?:run|name|if): (?![|>\"'])(.+)$", path.read_text(encoding="utf-8"), re.M):
                found += 1
                self.assertNotRegex(value.split(" #")[0], r":(\s|$)", path.name)
        self.assertGreater(found, 10)


class Downloads(unittest.TestCase):
    """The libraries that CI fetches for a few examples."""

    def fetch(self, *answers):
        replies = [io.BytesIO(a) if isinstance(a, bytes) else
                   urllib.error.HTTPError("https://example.org/x", a, "", {}, io.BytesIO()) for a in answers]
        with mock.patch("urllib.request.urlopen", side_effect=replies) as opened, mock.patch("time.sleep") as slept, mock.patch("builtins.print"):
            try:
                result = fetch_libs.download("https://example.org/x")
            except urllib.error.HTTPError as error:
                error.close()
                result = error.code
        return result, opened.call_count, [c.args[0] for c in slept.call_args_list]

    def test_busy_server_gets_more_attempts(self):
        self.assertEqual(self.fetch(429, 503, b"jar"), (b"jar", 3, [5, 15]))

    def test_gives_up_in_the_end(self):
        self.assertEqual(self.fetch(429, 429, 429, 429), (429, 4, [5, 15, 30]))

    def test_missing_file_is_not_asked_for_again(self):
        self.assertEqual(self.fetch(404), (404, 1, []))


class Server(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        serve.Handler.log_message = lambda *a: None
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), serve.Handler)
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()

    def get(self, path, method="GET"):
        c = http.client.HTTPConnection("127.0.0.1", self.httpd.server_port, timeout=10)
        c.request(method, path)
        r = c.getresponse()
        return r, r.read()

    def test_serves_the_page_with_its_headers(self):
        for path in ("/", "/index.html", "/?x=1"):
            r, body = self.get(path)
            self.assertEqual((r.status, body.decode()), (200, STANDALONE))
        self.assertIn("frame-ancestors 'none'", r.headers["Content-Security-Policy"])
        self.assertNotIn("unsafe", r.headers["Content-Security-Policy"])
        self.assertEqual(r.headers["X-Content-Type-Options"], "nosniff")
        self.assertNotIn("Python", r.headers["Server"])
        self.assertEqual(self.get("/", "HEAD")[1], b"")

    def test_serves_nothing_else(self):
        for path in ("/serve.py", "/.git/config", "/src/", "/../README.md", "/%2e%2e/README.md", "//index.html/..", "/index.html/../build.py", "/INDEX.HTML"):
            self.assertEqual(self.get(path)[0].status, 404, path)
        self.assertEqual(self.get("/", "POST")[0].status, 501)


if __name__ == "__main__":
    unittest.main()
