"""Keep the facts that go out of date current: language versions, support dates, and language flaws used in attacks.

    python tools/update_facts.py            # update src/shared and the Markdown guide, print what changed
    python tools/update_facts.py --check    # change nothing; exit 1 when something is out of date

Sources: endoflife.date, the npm registry, the Swift releases on GitHub, and CISA's catalogue of exploited vulnerabilities.
Only the addresses below are contacted. Every value must match a strict pattern, or the run stops and nothing is written.
Texts are never changed: when a language gets a new version line, the report asks a person to describe it.
Run python build.py afterwards. .github/workflows/freshness.yml does all this every week and opens a pull request.
"""
import argparse
import datetime
import json
import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANGUAGES, EXPLOITED = ROOT / "src/shared/languages.json", ROOT / "src/shared/exploited.json"
GUIDE = ROOT / "Programming-Languages-Learning-Map-Expanded.md"
EOL = {"Python": "python", "JavaScript": "nodejs", "Java": "oracle-jdk", "C#": "dotnet", "Go": "go", "Rust": "rust", "Kotlin": "kotlin",
       "PHP": "php", "Ruby": "ruby"}
KEV_URL = "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
KEV_SINCE = "2023-01-01"
# vendor and product in the catalogue -> our name. Only the languages themselves, not programs or libraries written in them.
KEV = [(r"PHP( Group)?", r"PHP", "PHP"), (r"Microsoft", r"\.NET.*", "C#"), (r"Oracle", r"Java SE.*|JRE.*|JDK.*|Java Runtime.*", "Java"),
       (r"Python.*", r"C?Python", "Python"), (r"Node\.js|OpenJS.*", r"Node\.js", "JavaScript"), (r"Go|Golang|Google", r"Go|Golang", "Go"),
       (r"Ruby.*", r"Ruby", "Ruby"), (r"Rust.*", r"Rust|Cargo", "Rust"), (r"JetBrains", r"Kotlin", "Kotlin"), (r"Apple|Swift.*", r"Swift", "Swift")]


class Unexpected(Exception):
    """A source answered with something that does not look like the data we use."""


def fetch(url):
    request = urllib.request.Request(url, headers={"Accept": "application/json", "User-Agent": "study-hub-facts"})
    with urllib.request.urlopen(request, timeout=40) as response:
        return json.load(response)


def checked(value, pattern, what):
    if not isinstance(value, str) or not re.fullmatch(pattern, value):
        raise Unexpected(f"{what}: unexpected value {value!r:.80}")
    return value


number = lambda v, what: checked(v, r"\d{1,4}(\.\d{1,4}){0,3}", what)
date = lambda v, what: checked(v, r"(19|20)\d\d-[01]\d-[0-3]\d", what)
order = lambda v: [int(x) for x in v.split(".")]


def from_endoflife(name, cycles, today):
    """Version, release date, support and version line, from the release cycles that endoflife.date lists."""
    out = [c for c in cycles if date(c["releaseDate"], name) <= today]
    newest = max(out, key=lambda c: order(number(c["cycle"], name)))
    lts = [c for c in out if c.get("lts") is True or (isinstance(c.get("lts"), str) and c["lts"] <= today)]
    lts = max(lts, key=lambda c: order(number(c["cycle"], name))) if lts else None
    month = lambda c: date(c["eol"], name)[:7]
    latest, line = number(newest["latest"], name), newest["cycle"]
    if name in ("Java", "C#"):
        label = ".NET " if name == "C#" else ""
        same = lts is newest
        version = f"{label}{line} LTS" if same else f"{label}{line} · LTS {lts['cycle']}"
        return {"version": version, "line": line, "released": date(newest["latestReleaseDate"], name), "support": f"LTS: {month(lts)}"}
    if name == "JavaScript":   # the line to use in production is the newest LTS, not an odd-numbered release
        pick = lts or newest
        return {"version": f"Node.js {number(pick['latest'], name)}{' LTS' if lts else ''}", "line": pick["cycle"],
                "released": date(pick["latestReleaseDate"], name), "support": month(pick)}
    if name in ("Go", "Rust"):   # supported until a later release comes out, not until a date
        major, minor = order(line)[:2]
        support = f"→ {name} {major}.{minor + (2 if name == 'Go' else 1)}"
    else:
        support = month(newest)
    return {"version": latest, "line": line, "released": date(newest["latestReleaseDate"], name), "support": support}


def latest_facts(today):
    """{language: {version, line, released, support}}; C++ is a standard and is updated by hand."""
    jobs = {name: (f"https://endoflife.date/api/{slug}.json", lambda d, name=name: from_endoflife(name, d, today)) for name, slug in EOL.items()}

    def typescript(d):
        version = number(d["dist-tags"]["latest"], "TypeScript")
        return {"version": version, "line": ".".join(version.split(".")[:2]), "released": date(d["time"][version][:10], "TypeScript"), "support": "–"}

    def swift(releases):
        r = next(r for r in releases if not r["prerelease"] and re.fullmatch(r"swift-[\d.]+-RELEASE", r["tag_name"]))
        version = number(r["tag_name"][6:-8], "Swift")
        return {"version": version, "line": ".".join(version.split(".")[:2]), "released": date(r["published_at"][:10], "Swift"), "support": "–"}

    jobs["TypeScript"] = ("https://registry.npmjs.org/typescript", typescript)
    jobs["Swift"] = ("https://api.github.com/repos/swiftlang/swift/releases?per_page=30", swift)
    with ThreadPoolExecutor(6) as pool:
        return dict(pool.map(lambda job: (job[0], job[1][1](fetch(job[1][0]))), jobs.items()))


def exploited(catalogue):
    rows = []
    for v in catalogue["vulnerabilities"]:
        for vendor, product, name in KEV:
            if v["dateAdded"] >= KEV_SINCE and re.fullmatch(vendor, v["vendorProject"]) and re.fullmatch(product, v["product"]):
                rows.append({"cve": checked(v["cveID"], r"CVE-\d{4}-\d{4,8}", "CISA"), "added": date(v["dateAdded"], "CISA"), "lang": name,
                             "product": checked(v["product"], r"[\w .#+,/&-]{1,80}", "CISA")})
                break
    return sorted(rows, key=lambda r: (r["added"], r["cve"]), reverse=True)


def compare(old, new):
    """Apply new facts to the stored list. Returns (changes, version lines that need a new text)."""
    changes, review = [], []
    for x in old:
        facts = new.get(x["name"])
        if not facts:
            continue
        if facts["line"] != x["line"]:
            review.append(f"{x['name']} {facts['line']} is out; the text still describes {x['line']}. "
                          "Update data/fresh.json in every language, then set \"line\" and \"notes\" in src/shared/languages.json")
        for key in ("version", "released", "support"):
            if x[key] != facts[key]:
                changes.append(f"{x['name']}: {key} {x[key]} → {facts[key]}")
                x[key] = facts[key]
    return changes, review


def dump(head, rows):
    """One row per line, so that a change is easy to read in a diff."""
    lines = [f' "{k}": {json.dumps(v, ensure_ascii=False)},' for k, v in head.items()]
    return "{\n" + "\n".join(lines) + '\n "list": [\n' + ",\n".join("  " + json.dumps(r, ensure_ascii=False) for r in rows) + "\n ]\n}\n"


def update_guide(text, rows):
    for x in rows:
        pattern = re.compile(rf"^(\| {re.escape(x['name'])} \| )(?:[^|]*\d[^|]*)( \| )[^|]*( \| [^|]+ \| [^|]+ \| [^|]+ \|)$", re.M)
        text = pattern.sub(lambda m, x=x: f"{m[1]}{x['version']}{m[2]}{x['support']}{m[3]}", text)
    return text


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true", help="change nothing; exit 1 when something is out of date")
    args = ap.parse_args()
    today = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
    store, attacks = json.loads(LANGUAGES.read_text(encoding="utf-8")), json.loads(EXPLOITED.read_text(encoding="utf-8"))
    changes, review = compare(store["list"], latest_facts(today))
    rows = exploited(fetch(KEV_URL))
    if not rows:
        raise Unexpected("CISA: no language found in the catalogue; its format may have changed")
    known = {r["cve"] for r in attacks["list"]}
    changes += [f"{r['lang']}: {r['cve']} is used in attacks (added {r['added']})" for r in rows if r["cve"] not in known]
    changes += [f"{c} left the catalogue" for c in sorted(known - {r["cve"] for r in rows})]

    print("## Changed\n\n" + ("\n".join(f"- {c}" for c in changes) or "Nothing: everything is current."))
    if review:
        print("\n## Needs a person\n\n" + "\n".join(f"- {r}" for r in review))
    if args.check:
        return 1 if changes or review else 0
    if changes:
        store["checked"] = today
        write = lambda path, text: path.write_text(text, encoding="utf-8", newline="\n")
        write(LANGUAGES, dump({"checked": today}, store["list"]))
        write(EXPLOITED, dump({"source": KEV_URL}, rows))
        write(GUIDE, update_guide(GUIDE.read_text(encoding="utf-8"), store["list"]))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
