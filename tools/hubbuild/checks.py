"""Translations are checked against English before anything is written, so every language shows the same page."""
import re
from collections import Counter

# Strings that must stay identical to English (they are keys, names, links or code)
LOCKED = [re.compile(p) for p in (
    r"^data\.languages\.\d+\.0$",                 # language names are used by the goal filter
    r"^data\.goals\.\d+\.1\.\d+$",
    r"^data\.path\.\d+\.lv$",                     # level keys used for colours
    r"^data\.projects\.\d+\.0$",
    r"^data\.(snippets|sqlExamples|pitfallCode|vulns|findbug)\.\d+\.id$",   # names of example files
    r"^data\.pitfallCode\.\d+\.lang$",
    r"^data\.vulns\.\d+\.(cwe|owasp)$",
    r"^data\.fresh\.\d+\.0$",
    r"^data\.owasp\.\d+\.0$",
    r"^data\.glossary\.\d+\.0$",                  # the English term stays, the explanation is translated
    r"^data\.terminal\.\d+\.[123]$",              # shell commands are never translated
    r"^data\.quizzes\.\w+\.\d+\.4$",            # names of example files
    r"^data\.roles\.\d+\.id$",
    r"^data\.roles\.\d+\.lessons\.\d+\.code$",
)]


def placeholders(text):
    return set(re.findall(r"\{\w+\}", text))


def skeleton(html):
    """Element ids, in-page links and tag counts: translations may reword text, not restructure the page."""
    return (set(re.findall(r'\sid="([^"]+)"', html)), sorted(re.findall(r'href="([^"]+)"', html)),
            Counter(re.findall(r"<([a-z][a-z0-9]*)\b", html)))


def merge(en, tr, path, errors):
    """Return the translation with shared values (null in the file) filled in from English, recording every mismatch."""
    if tr is None:
        return en
    if isinstance(en, dict):
        if not isinstance(tr, dict):
            errors.append(f"{path}: expected an object")
            return en
        errors += [f"{path}.{k}: unexpected key" for k in tr.keys() - en.keys()]
        errors += [f"{path}.{k}: missing" for k in en.keys() - tr.keys()]
        return {k: merge(v, tr[k], f"{path}.{k}", errors) if k in tr else v for k, v in en.items()}
    if isinstance(en, list):
        if not isinstance(tr, list) or len(tr) != len(en):
            errors.append(f"{path}: {len(tr) if isinstance(tr, list) else 'not a list'} items, expected {len(en)}")
            return en
        return [merge(a, b, f"{path}.{i}", errors) for i, (a, b) in enumerate(zip(en, tr))]
    if isinstance(en, str):
        if not isinstance(tr, str) or (en.strip() and not tr.strip()):
            errors.append(f"{path}: empty or not text")
            return en
        rel = path.split(".", 1)[1]
        if (en.startswith(("https://", "http://")) or any(p.search(rel) for p in LOCKED)) and tr != en:
            errors.append(f"{path}: must stay {en!r}")
            return en
        if tags(en) != tags(tr):
            errors.append(f"{path}: HTML tags differ from English {dict(tags(en))} / {dict(tags(tr))}")
        return tr
    if tr != en or type(tr) is not type(en):   # numbers and booleans, such as the index of the correct answer
        errors.append(f"{path}: must stay {en!r}")
    return en


def tags(text):
    return Counter(re.findall(r"</?(?:code|strong|em|b|a|p|ul|li)\b", text))


def check_language(en, tr, lang):
    """Merge one translation into the English structure. Returns (merged, errors)."""
    errors = []
    # section HTML has its own, more readable check below, so merge() only sees that the files exist
    merged = merge({k: en[k] for k in ("ui", "data")}, {k: tr[k] for k in ("ui", "data")}, lang, errors)
    for key, text in en["ui"].items():
        if placeholders(text) != placeholders(tr["ui"].get(key, "")):
            errors.append(f"{lang}.ui.{key}: placeholders must be {sorted(placeholders(text))}")
    errors += [f"{lang}.sections.{k}: unexpected file" for k in tr["sections"].keys() - en["sections"].keys()]
    merged["sections"] = {}
    for name, a in en["sections"].items():
        b = merged["sections"][name] = tr["sections"].get(name, a)
        if name not in tr["sections"]:
            errors.append(f"{lang}.sections.{name}: missing file")
            continue
        (ida, linka, taga), (idb, linkb, tagb) = skeleton(a), skeleton(b)
        if ida != idb:
            errors.append(f"{lang}.sections.{name}: element ids differ {sorted(ida ^ idb)}")
        if linka != linkb:
            errors.append(f"{lang}.sections.{name}: links differ {linka} / {linkb}")
        if taga != tagb:
            diff = {t: (taga[t], tagb[t]) for t in taga.keys() | tagb.keys() if taga[t] != tagb[t]}
            errors.append(f"{lang}.sections.{name}: tag counts differ (en, {lang}) {diff}")
    return merged, errors


def check_structure(en, layout, examples, shared):
    """English content, page layout, shared facts and example files must agree with each other."""
    errors = []
    listed = [s for p in layout["parts"] for s in p["sections"]]
    errors += [f"sections.json: '{s}' is listed twice" for s, n in Counter(listed).items() if n > 1]
    errors += [f"sections.json: no file sections/{s}.html" for s in listed if s not in en["sections"]]
    errors += [f"sections/{s}.html is not listed in sections.json" for s in en["sections"] if s not in listed and s != "home"]
    errors += [f"ui.{key}_{p['id']} is missing" for p in layout["parts"] for key in ("part", "partsum") if f"{key}_{p['id']}" not in en["ui"]]
    errors += [f"sections/{s}.html: inline style attributes are blocked by the page's Content-Security-Policy" for s, html in en["sections"].items() if " style=" in html]
    data = en["data"]
    for key, have in (("snippets", "tasks"), ("sqlExamples", "sql"), ("pitfallCode", "pitfalls"), ("vulns", "vulns")):
        ids = {x["id"] for x in data[key]}
        errors += [f"data.{key} and src/examples/{have} differ: {x}" for x in sorted(ids ^ examples[have].keys())]
    bugs = examples["findbug"]
    errors += [f"data.findbug and src/examples/findbug.json differ: {x}" for x in sorted({x["id"] for x in data["findbug"]} ^ {x["id"] for x in bugs})]
    errors += [f"findbug.json: {x['id']} links to an unknown vulnerability" for x in bugs if x["vuln"] and x["vuln"] not in examples["vulns"]]
    errors += [f"findbug.json: {x['id']} repeats a fix or the vulnerable line" for x in bugs if len({*x["fixes"], x["lines"][x["bug"]].strip()}) != len(x["fixes"]) + 1]
    if not {x["name"] for x in shared["languages"]["list"]} == data["switch"].keys() == shared["switch"].keys():
        errors.append("data.switch, shared/switch.json and shared/languages.json list different languages")
    errors += [f"data.switch: {name} needs one condition in shared/switch.json per note" for name, notes in data["switch"].items() if len(notes) != len(shared["switch"].get(name, []))]
    lessons = {l["code"] for r in data["roles"] for l in r["lessons"]}
    errors += [f"role lessons and src/examples/roles.json differ: {x}" for x in sorted(lessons ^ examples["roles"].keys())]
    questions = [(f"quizzes.{k}", q) for k, qs in data["quizzes"].items() for q in qs] + [("exam", q) for q in data["exam"]]
    questions += [(f"roles.{r['id']}.{f}", [q["q"], q["a"], q["c"], q["e"]]) for r in data["roles"] for f in ("quiz", "exam") for q in r[f]]
    asked = {q[4] for _, q in questions if len(q) > 4}
    errors += [f"quizzes.out and src/examples/output differ: {x}" for x in sorted(asked ^ examples["output"].keys())]
    for where, (text, options, right, *_) in questions:
        if not 0 <= right < len(options) or len(set(options)) != len(options):
            errors.append(f"{where}: bad answer index or repeated option in {text!r}")
    names = [row[0] for row in data["languages"]]
    errors += [f"shared/languages.json and data.languages differ: {x}" for x in sorted(set(names) ^ {x["name"] for x in shared["languages"]["list"]})]
    errors += [f"shared/languages.json and data.fresh differ: {x}" for x in sorted({r[0] for r in data["fresh"]} ^ {x["name"] for x in shared["languages"]["list"]})]
    for x in shared["languages"]["list"]:
        errors += [f"ui.{field}_{v} is missing ({x['name']})" for field in ("typing", "exec", "mem", "err", "conc") for v in x[field] if f"{field}_{v}" not in en["ui"]]
    return errors
