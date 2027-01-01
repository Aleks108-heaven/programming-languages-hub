"""Read src/content, src/shared and src/examples into one dictionary per interface language."""
import json
import re
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent.parent / "src"
# Interface languages. To add one: a line here and a src/content/<code>/ folder with the same files as en/.
LANGS = {"en": ("EN", "English"), "uk": ("UA", "Українська"), "pl": ("PL", "Polski"), "es": ("ES", "Español")}
# Programming languages in the code examples, in display order: file name -> label
CODE_LANGS = {"python": "Python", "typescript": "TypeScript", "javascript": "JavaScript", "java": "Java", "kotlin": "Kotlin", "csharp": "C#",
              "go": "Go", "rust": "Rust", "cpp": "C++", "swift": "Swift", "php": "PHP", "ruby": "Ruby"}


def read(path):
    return path.read_text(encoding="utf-8").replace("\r\n", "\n")


def load_json(path):
    try:
        return json.loads(read(path))
    except json.JSONDecodeError as e:
        raise SystemExit(f"{path.relative_to(SRC.parent)}: not valid JSON ({e})") from None


def snippet(path):
    """An example's code. When the file marks a part with [show] and [/show] comments, only that part, without its indent."""
    lines = read(path).rstrip().split("\n")
    marks = [i for i, line in enumerate(lines) if re.fullmatch(r"\s*(//|#) \[/?show\]", line)]
    if marks:
        if len(marks) != 2:
            raise SystemExit(f"{path}: needs exactly one [show] and one [/show]")
        lines = lines[marks[0] + 1:marks[1]]
        while lines and not lines[-1].strip():
            lines.pop()
        indent = min(len(x) - len(x.lstrip()) for x in lines if x.strip())
        lines = [x[indent:] for x in lines]
    return "\n".join(lines)


def bug_tasks(folder):
    """The "find the vulnerable line" tasks: one file each, where a [bug] comment ends the line to find, and the possible fixes.

    The right fix comes first in findbug.json; the page shows them in random order.
    """
    out = []
    for task in load_json(folder.with_suffix(".json")):
        files = list((folder / task["id"]).iterdir())
        lines = snippet(files[0]).split("\n")
        marked = [i for i, line in enumerate(lines) if re.search(r" (//|#) \[bug\]$", line)]
        if len(files) != 1 or len(marked) != 1:
            raise SystemExit(f"{folder / task['id']}: needs one file with one [bug] line")
        lines[marked[0]] = re.sub(r" +(//|#) \[bug\]$", "", lines[marked[0]])
        out.append({**task, "lang": {**CODE_LANGS, "yaml": "YAML"}[files[0].stem], "lines": lines, "bug": marked[0]})
    if {t["id"] for t in out} != {p.name for p in folder.iterdir()}:
        raise SystemExit(f"{folder} and findbug.json list different tasks")
    return out


def load_examples():
    ex = SRC / "examples"
    by_lang = lambda folder, suffix="": {label: snippet(p) for name, label in CODE_LANGS.items() for p in folder.glob(f"{name}{suffix}.*")}
    pairs = {}
    for folder in sorted((ex / "vulns").iterdir()):
        bad, good = by_lang(folder, ".bad"), by_lang(folder, ".good")
        if bad.keys() != good.keys():
            raise SystemExit(f"{folder}: every language needs a .bad and a .good file ({sorted(bad.keys() ^ good.keys())})")
        pairs[folder.name] = {label: [bad[label], good[label]] for label in bad}
    return {
        "tasks": {f.name: by_lang(f) for f in sorted((ex / "tasks").iterdir())},
        "vulns": pairs,
        "findbug": bug_tasks(ex / "findbug"),
        "output": {f.name: [CODE_LANGS[p.stem], snippet(p)] for f in sorted((ex / "output").iterdir()) for p in f.iterdir()},
        "sql": {p.stem: snippet(p) for p in sorted((ex / "sql").iterdir())},
        "pitfalls": {p.name.split(".")[0]: [snippet(p), snippet(next(p.parent.glob(p.name.split(".")[0] + ".good.*")))]
                     for p in sorted((ex / "pitfalls").glob("*.bad.*"))},
        "roles": {k: [[label, snippet(ex / "roles" / k / name)] for name, label in files] for k, files in load_json(ex / "roles.json").items()},
    }


def load_language(code):
    """{'ui': {...}, 'sections': {id: html}, 'data': {...}} for one interface language."""
    folder = SRC / "content" / code
    data = {}
    for p in sorted((folder / "data").glob("*.json")):
        for key, value in load_json(p).items():
            if key in data:
                raise SystemExit(f"{p}: '{key}' is already defined in another data file")
            data[key] = value
    return {"ui": load_json(folder / "ui.json"),
            "sections": {p.stem: read(p).strip() for p in sorted((folder / "sections").glob("*.html"))},
            "data": data}


def load_shared():
    """Facts with no words to translate (tool names, versions, rankings), from src/shared/*.json."""
    return {p.stem: load_json(p) for p in sorted((SRC / "shared").glob("*.json"))}
