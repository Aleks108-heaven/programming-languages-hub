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

    def test_csrf(self):
        session = {"user_id": 1, "csrf_token": "t0ken"}
        for kind, form, expected in (("bad", {}, "evil@x"), ("good", {}, "ann@x"), ("good", {"csrf_token": "guess"}, "ann@x"), ("good", {"csrf_token": "t0ken"}, "evil@x")):
            users = {1: {"email": "ann@x"}}
            try:
                load("csrf", kind)["change_email"](session, {"email": "evil@x", **form}, users)
            except PermissionError:
                pass
            self.assertEqual(users[1]["email"], expected, (kind, form))

    def test_race_condition(self):
        class Racing:
            """Runs another withdrawal just before this request's UPDATE."""
            def __init__(self, db, other):
                self.db, self.other, self.commit = db, other, db.commit

            def execute(self, sql, values):
                if sql.startswith("UPDATE") and self.other:
                    other, self.other = self.other, None
                    other()
                return self.db.execute(sql, values)

        for kind, paid in (("bad", 2), ("good", 1)):
            db, withdraw, done = sqlite3.connect(":memory:"), load("race-condition", kind)["withdraw"], []
            db.executescript("CREATE TABLE accounts(id, balance); INSERT INTO accounts VALUES (1, 100)")
            one = lambda: (withdraw(db, 1, 80), done.append(1))
            try:
                withdraw(Racing(db, one), 1, 80)
                done.append(1)
            except ValueError:
                pass
            self.assertEqual(len(done), paid, kind)
            self.assertEqual(db.execute("SELECT balance FROM accounts").fetchone()[0], 20)

    def test_hard_coded_secrets(self):
        self.assertIn("API_KEY", load("hard-coded-secrets", "bad"))
        headers = load("hard-coded-secrets", "good")["headers"]
        with mock.patch.dict(os.environ, API_KEY="from-outside"):
            self.assertEqual(headers(), {"Authorization": "Bearer from-outside"})
        with mock.patch.dict(os.environ, clear=True), self.assertRaises(KeyError):
            headers()

    def test_xss(self):
        attack = "<script>x</script>"
        self.assertIn("<script>", load("xss", "bad")["comment_html"](attack))
        self.assertNotIn("<script>", load("xss", "good")["comment_html"](attack))


FINDBUG = VULNS.parent / "findbug"
TASKS = {t["id"]: t for t in json.loads((FINDBUG.parent / "findbug.json").read_text(encoding="utf-8"))}


def variants(task):
    """The source of a "find the vulnerable line" task as it is, then with each fix (the right one first)."""
    text = next((FINDBUG / task).iterdir()).read_text(encoding="utf-8")
    line = next(x for x in text.split("\n") if x.endswith("[bug]"))
    indent = line[:len(line) - len(line.lstrip())]
    return [text, *(text.replace(line, indent + fix) for fix in TASKS[task]["fixes"])]


def run_source(source):
    scope = {}
    exec(compile(source, "task", "exec"), scope)
    return scope


class FindBug(unittest.TestCase):
    """The attack works on the original and is stopped by the right fix. Wrong fixes leave it open or break the feature."""

    def test_report_sorting(self):
        secret_first = "CASE WHEN (SELECT name FROM users WHERE id = 2) LIKE {} THEN id ELSE -id END"
        seen = []
        for source in variants("report-sorting"):
            db = database()
            db.executescript("ALTER TABLE orders ADD status; INSERT INTO orders VALUES (43, 5, 1, 'new');")
            run = lambda sort: [r[0] for r in run_source(source)["list_orders"](db, 1, None, sort)]
            # char(98) is "b", so the attack needs no quotes
            leaks = run(secret_first.format("char(98,37)")) != run(secret_first.format("char(97,37)"))
            seen.append((leaks, run("total") == [43, 41]))
        self.assertEqual(seen, [(True, True), (False, True), (True, True), (False, False)])

    def test_coupon(self):
        class Slow:
            """Lets another request redeem the coupon between this request's read and its write."""
            def __init__(self, db, other):
                self.db, self.other = db, other

            def execute(self, sql, values):
                if sql.startswith("UPDATE") and self.other:
                    other, self.other = self.other, None
                    other()
                return self.db.execute(sql, values)

            def commit(self):
                self.db.commit()

        seen = []
        for source in variants("coupon"):
            db, redeem, results = sqlite3.connect(":memory:"), run_source(source)["redeem"], []
            db.executescript("CREATE TABLE coupons(code, used_by); INSERT INTO coupons VALUES ('NY', NULL)")
            results.append(redeem(Slow(db, lambda: results.append(redeem(db, "NY", 2))), "NY", 1))
            seen.append(results.count(True))
        self.assertEqual(seen, [2, 1, 2, 2])

    def test_payment_log(self):
        seen = []
        with mock.patch.dict(os.environ, PAYMENT_KEY="sk_secret"):
            for source in variants("payment-log"):
                with self.assertLogs("payments", "DEBUG") as logs:
                    run_source(source)["charge"](lambda *a, **k: {"status": "paid", "id": 1}, 5, "tok")
                seen.append("sk_secret" in "".join(logs.output))
        self.assertEqual(seen, [True, False, True, True])


FINDBUG_JS = r"""
import fs from "node:fs"; import path from "node:path";
const out = {}, load = (task, i) => import(`./${task}-${i}.mjs`);
for (const i of [0, 1, 2, 3]) {
  const { readInvoice } = await load("invoice-download", i), { profileCard } = await load("profile-card", i), { sessionCookie } = await load("session-cookie", i);
  const read = async name => { try { return String(await readInvoice(1, name)) } catch { return "blocked" } };
  out[i] = {
    own: await read("a.pdf"), other: [await read("../2/a.pdf"), await read("../../invoices/2/a.pdf"), await read("../../2/a.pdf")].includes("private"),
    html: ["<img src=x onerror=alert(1)>", "<SCRIPT>x</SCRIPT>"].some(bio => /<(img|script)/i.test(profileCard({ name: "a", id: 1, joined: "2026-01-01", bio }))),
    crossSite: /SameSite=None/.test(sessionCookie("x")),
  };
}
console.log(JSON.stringify(out));
"""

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
    csrf: await attempt(async () => { const users = new Map([[1, {}]]); (await load("csrf", k)).changeEmail({ headers: { "sec-fetch-site": "cross-site" }, body: { email: "evil" } }, { userId: 1 }, users); return users.get(1).email }),
    spent: await (async () => {
      const money = new DatabaseSync(":memory:"), { withdraw } = await load("race-condition", k);
      money.exec("CREATE TABLE accounts(id, balance); INSERT INTO accounts VALUES (1, 100)");
      const later = f => async (sql, values) => { await null; return money.prepare(sql)[f](...values) };
      const both = await Promise.allSettled([1, 2].map(() => withdraw({ get: later("get"), run: later("run") }, 1, 80)));
      return both.filter(x => x.status === "fulfilled").length;
    })(),
    key: await attempt(async () => (await load("hard-coded-secrets", k)).headers().Authorization),
    ssrf: await attempt(async () => { globalThis.fetch = async () => ({ arrayBuffer: () => "fetched" }); return (await load("ssrf", k)).fetchAvatar("http://169.254.169.254/") }),
  };
}
console.log(JSON.stringify(out));
"""


@unittest.skipUnless(tool("node"), "needs Node.js")
class JavaScript(unittest.TestCase):
    def test_findbug(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d).resolve()
            for owner, text in (("1", "mine"), ("2", "private")):
                (root / "invoices" / owner).mkdir(parents=True)
                (root / "invoices" / owner / "a.pdf").write_text(text)
            for task in ("invoice-download", "profile-card", "session-cookie"):
                for i, source in enumerate(variants(task)):
                    source = source.replace('"/srv/invoices"', json.dumps((root / "invoices").as_posix()))
                    (root / f"{task}-{i}.mjs").write_text(source, encoding="utf-8")
            (root / "run.mjs").write_text(FINDBUG_JS, encoding="utf-8")
            p = subprocess.run([tool("node"), "run.mjs"], cwd=root, capture_output=True, text=True, timeout=60)
        self.assertEqual(p.returncode, 0, p.stderr)
        open_, fixed = ({"own": "mine", "other": x, "html": x, "crossSite": x} for x in (True, False))
        self.assertEqual(json.loads(p.stdout), {"0": open_, "1": fixed, "2": open_, "3": open_})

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
        self.assertEqual([out["bad"][k] for k in ("csrf", "spent", "key")], ["evil", 2, "Bearer example-key-in-the-code"])
        self.assertEqual({k: out["good"].pop(k) for k in ("csrf", "spent", "key")}, {"csrf": "blocked", "spent": 1, "key": "blocked"})   # no API_KEY here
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
