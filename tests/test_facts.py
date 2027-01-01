"""The fact updater: right versions from the sources' data, and nothing written when a source sends something strange.

    python -m unittest tests.test_facts        (no network)
"""
import copy
import json
import unittest

from tools import update_facts as facts

DAY = "2027-01-01"


def cycle(name, released, latest, eol, lts=False, updated="2026-12-08"):
    return {"cycle": name, "releaseDate": released, "latest": latest, "latestReleaseDate": updated, "eol": eol, "lts": lts}


class Versions(unittest.TestCase):
    def test_newest_line_wins_and_future_ones_are_ignored(self):
        data = [cycle("3.9", "2020-10-05", "3.9.25", "2025-10-31"), cycle("3.15", "2026-10-09", "3.15.3", "2031-10-31"),
                cycle("3.16", "2027-10-01", "3.16.0", "2032-10-31")]
        self.assertEqual(facts.from_endoflife("Python", data, DAY),
                         {"version": "3.15.3", "line": "3.15", "released": "2026-12-08", "support": "2031-10"})

    def test_long_term_support(self):
        java = [cycle("27", "2026-09-15", "27.0.1", "2027-03-31"), cycle("25", "2025-09-16", "25.0.5", "2030-09-30", lts=True)]
        self.assertEqual(facts.from_endoflife("Java", java, DAY)["version"], "27 · LTS 25")
        self.assertEqual(facts.from_endoflife("Java", java, DAY)["support"], "LTS: 2030-09")
        node = [cycle("27", "2026-10-20", "27.1.0", "2029-06-01"), cycle("26", "2026-05-05", "26.15.1", "2029-04-30", lts="2026-10-28")]
        self.assertEqual(facts.from_endoflife("JavaScript", node, DAY)["version"], "Node.js 26.15.1 LTS")

    def test_support_until_a_later_release(self):
        self.assertEqual(facts.from_endoflife("Go", [cycle("1.27", "2026-08-19", "1.27.5", False)], DAY)["support"], "→ Go 1.29")
        self.assertEqual(facts.from_endoflife("Rust", [cycle("1.101", "2026-12-24", "1.101.0", False)], DAY)["support"], "→ Rust 1.102")

    def test_strange_values_stop_the_run(self):
        for field, value in (("latest", "<img src=x>"), ("latest", None), ("latestReleaseDate", "soon"), ("eol", True)):
            with self.subTest(field), self.assertRaises(facts.Unexpected):
                facts.from_endoflife("PHP", [{**cycle("8.6", "2026-11-19", "8.6.1", "2030-12-31"), field: value}], DAY)


class Attacks(unittest.TestCase):
    def rows(self, *entries):
        return facts.exploited({"vulnerabilities": [dict(zip(("vendorProject", "product", "cveID", "dateAdded"), e)) for e in entries]})

    def test_only_languages_and_only_recent(self):
        rows = self.rows(("PHP Group", "PHP", "CVE-2026-109618", "2026-10-26"), ("PHP", "PHPMailer", "CVE-2016-10033", "2025-07-07"),
                         ("Oracle", "Java SE", "CVE-2013-2465", "2022-03-28"), ("Microsoft", "Windows", "CVE-2026-1", "2026-01-01"))
        self.assertEqual([(r["cve"], r["lang"]) for r in rows], [("CVE-2026-109618", "PHP")])

    def test_strange_identifier_stops_the_run(self):
        with self.assertRaises(facts.Unexpected):
            self.rows(("PHP Group", "PHP", "<script>", "2026-10-26"))


class Stored(unittest.TestCase):
    def setUp(self):
        self.store = json.loads(facts.LANGUAGES.read_text(encoding="utf-8"))

    def test_changes_and_new_lines_are_reported(self):
        rows = copy.deepcopy(self.store["list"])
        new = {"version": "9.0.0", "line": "9.0", "released": "2027-11-20", "support": "2031-12"}
        changes, review = facts.compare(rows, {"PHP": new})
        self.assertEqual(len(changes), 3)
        self.assertIn("PHP 9.0 is out", review[0])
        php = next(x for x in rows if x["name"] == "PHP")
        self.assertEqual((php["version"], php["line"]), ("9.0.0", "8.6"))   # the line waits for a person

    def test_guide_and_files_keep_their_form(self):
        guide = facts.GUIDE.read_text(encoding="utf-8")
        self.assertEqual(facts.update_guide(guide, self.store["list"]), guide)
        rows = copy.deepcopy(self.store["list"])
        next(x for x in rows if x["name"] == "Rust")["version"] = "1.999.0"
        changed = [(a, b) for a, b in zip(guide.split("\n"), facts.update_guide(guide, rows).split("\n")) if a != b]
        self.assertEqual(len(changed), 1)
        self.assertIn("| Rust | 1.999.0 |", changed[0][1])
        self.assertEqual(facts.dump({"checked": self.store["checked"]}, self.store["list"]), facts.LANGUAGES.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
