"""The vulnerability pairs must do what the page says: the risky version gives way, the safer one holds.

    python -m unittest tests.test_vulns
Uses harmless inputs, temporary folders and in-memory databases only. Python and JavaScript are exercised here
(Java's deserialization filter too, when a JDK is present); tools/check_examples.py compiles the rest.
"""
import json
import os
import pickle
import runpy
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest import mock

VULNS = Path(__file__).resolve().parent.parent / "src" / "examples" / "vulns"


def tool(name):
    return os.environ.get("HUB_" + name.upper()) or shutil.which(name)


def load(vuln, kind):
    return runpy.run_path(str(VULNS / vuln / f"python.{kind}.py"))


def database():
    db = sqlite3.connect(":memory:")
    db.executescript("""CREATE TABLE users(id, name); INSERT INTO users VALUES (1, 'ann'), (2, 'bob');
                        CREATE TABLE orders(id, total, owner_id); INSERT INTO orders VALUES (41, 10, 1), (42, 20, 2);""")
    return db


class Python(unittest.TestCase):
    def test_sql_injection(self):
        attack = "' OR '1'='1"
        self.assertEqual(len(load("sql-injection", "bad")["find_user"](database(), attack)), 2)
        good = load("sql-injection", "good")["find_user"]
        self.assertEqual(good(database(), attack), [])
        self.assertEqual(good(database(), "ann"), [(1, "ann")])

    def test_command_injection(self):
        for kind, shell in (("bad", True), ("good", False)):
            with mock.patch("subprocess.run", return_value=types.SimpleNamespace(stdout="")) as run:
                load("command-injection", kind)["count_lines"]("a.txt; echo hacked")
            command = run.call_args.args[0]
            self.assertEqual(run.call_args.kwargs.get("shell", False), shell)
            if not shell:
                self.assertEqual(command, ["wc", "-l", "--", "a.txt; echo hacked"])

    def test_path_traversal(self):
        with tempfile.TemporaryDirectory() as d:
            uploads = Path(d).resolve() / "uploads"
            uploads.mkdir()
            (uploads / "a.txt").write_text("fine")
            (uploads.parent / "secret.txt").write_text("secret")
            bad, good = load("path-traversal", "bad")["read_upload"], load("path-traversal", "good")["read_upload"]
            bad.__globals__["UPLOADS"] = good.__globals__["UPLOADS"] = uploads
            self.assertEqual(bad("../secret.txt"), b"secret")
            self.assertEqual(good("a.txt"), b"fine")
            with self.assertRaises(PermissionError):
                good("../secret.txt")

    def test_deserialization(self):
        class Payload:
            def __reduce__(self):
                return (os.getenv, ("PATH",))   # harmless stand-in for "any function with any arguments"

        attack = pickle.dumps(Payload())
        self.assertEqual(load("deserialization", "bad")["load_session"](attack), os.getenv("PATH"))
        good = load("deserialization", "good")["load_session"]
        self.assertEqual(good(b'{"user_id": 7, "admin": true}'), {"user_id": 7})
        for data in (attack, b"[]", b'{"user_id": "7"}'):
            with self.assertRaises(ValueError):
                good(data)

    def test_access_control(self):
        me = {"id": 1}
        self.assertEqual(load("access-control", "bad")["get_order"](database(), 42, me), (42, 20))
        good = load("access-control", "good")["get_order"]
        self.assertEqual(good(database(), 41, me), (41, 10))
        with self.assertRaises(LookupError):
            good(database(), 42, me)

    def test_weak_random(self):
        import random
        bad, good = load("weak-random", "bad")["reset_token"], load("weak-random", "good")["reset_token"]
        random.seed(1); first = bad()
        random.seed(1); self.assertEqual(bad(), first)         # predictable
        random.seed(1); a = good()
        random.seed(1); self.assertNotEqual(good(), a)
        self.assertGreaterEqual(len(a), 43)

    def test_ssrf(self):
        requests = types.ModuleType("requests")
        requests.get = mock.Mock()
        with mock.patch.dict(sys.modules, requests=requests):
            good = load("ssrf", "good")["fetch_avatar"]
            for url in ("http://169.254.169.254/latest", "http://images.example.com/a", "https://images.example.com@evil.test/",
                        "https://images.example.com.evil.test/a", "file:///etc/passwd"):
                with self.assertRaises(ValueError, msg=url):
                    good(url)
            requests.get.assert_not_called()
            good("https://images.example.com/a.png")
            self.assertEqual(requests.get.call_args.kwargs, {"timeout": 5, "allow_redirects": False})

    def test_xss(self):
        attack = "<script>x</script>"
        self.assertIn("<script>", load("xss", "bad")["comment_html"](attack))
        self.assertNotIn("<script>", load("xss", "good")["comment_html"](attack))


JS = r"""
import { DatabaseSync } from "node:sqlite"; import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const dir = process.argv[2], out = {};
const load = (v, k) => import(pathToFileURL(path.join(dir, v, `javascript.${k}.js`)));
const attempt = async f => { try { return await f() } catch (e) { return "blocked" } };
for (const k of ["bad", "good"]) {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE users(id,name); INSERT INTO users VALUES(1,'ann'),(2,'bob'); CREATE TABLE orders(id,total,owner_id); INSERT INTO orders VALUES(41,10,1),(42,20,2)");
  out[k] = {
    sql: (await load("sql-injection", k)).findUser(db, "' OR '1'='1").length,
    order: await attempt(async () => (await load("access-control", k)).getOrder(db, 42, { id: 1 }).total),
    session: await attempt(async () => (await load("deserialization", k)).loadSession("globalThis.pwned = 1, {userId: 7}").userId),
    token: (await load("weak-random", k)).resetToken().length,
    ssrf: await attempt(async () => { globalThis.fetch = async () => ({ arrayBuffer: () => "fetched" }); return (await load("ssrf", k)).fetchAvatar("http://169.254.169.254/") }),
  };
}
console.log(JSON.stringify(out));
"""


@unittest.skipUnless(tool("node"), "needs Node.js")
class JavaScript(unittest.TestCase):
    def test_pairs(self):
        with tempfile.TemporaryDirectory() as d:
            shutil.copytree(VULNS, Path(d) / "vulns")
            (Path(d) / "package.json").write_text('{"type":"module"}')
            (Path(d) / "run.mjs").write_text(JS, encoding="utf-8")
            p = subprocess.run([tool("node"), "--no-warnings", "run.mjs", "vulns"], cwd=d, capture_output=True, text=True, timeout=60)
        self.assertEqual(p.returncode, 0, p.stderr)
        out = json.loads(p.stdout)
        self.assertEqual(out["bad"]["sql"], 2)
        self.assertEqual(out["bad"]["order"], 20)
        self.assertEqual(out["bad"]["session"], 7)      # the attacker's expression ran
        self.assertEqual(out["bad"]["ssrf"], "fetched")
        self.assertEqual(out["good"], {"sql": 0, "order": "blocked", "session": "blocked", "token": 43, "ssrf": "blocked"})


@unittest.skipUnless(tool("javac") and tool("java"), "needs a JDK")
class Java(unittest.TestCase):
    def test_deserialization_filter(self):
        check = """import java.io.*; class Check { public static void main(String[] a) throws Exception {
            for (Object o : new Object[]{new DeserializationGood.Session(7), new java.util.ArrayList<>(java.util.List.of(1))}) {
                var bytes = new ByteArrayOutputStream(); new ObjectOutputStream(bytes).writeObject(o);
                try { System.out.println(DeserializationGood.loadSession(new ByteArrayInputStream(bytes.toByteArray()))); }
                catch (InvalidClassException e) { System.out.println("rejected"); } } } }"""
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / "Check.java").write_text(check)
            shutil.copy(VULNS / "deserialization" / "java.good.java", Path(d) / "DeserializationGood.java")
            subprocess.run([tool("javac"), "Check.java", "DeserializationGood.java"], cwd=d, check=True, timeout=60)
            out = subprocess.run([tool("java"), "-cp", d, "Check"], capture_output=True, text=True, timeout=60)
        self.assertEqual(out.stdout.split("\n")[:2], ["Session[userId=7]", "rejected"], out.stderr)


if __name__ == "__main__":
    unittest.main()
