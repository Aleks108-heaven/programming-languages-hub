"""Assemble index.html and its Content-Security-Policy."""
import base64
import hashlib
import json
import re

from . import bundle, checks, content

SEARCH = ("Study hub for comparing programming languages: the same tasks in eleven languages, common vulnerabilities with risky and safer code, "
          "SQL, testing, a learning path from internship to mid-level, quizzes and exams. Search with Ctrl+K, light and dark themes, "
          "in English, Ukrainian, Polish and Spanish.")
FAVICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E"
           "%3Crect width='32' height='32' rx='7' fill='%230e6b5c'/%3E"
           "%3Ctext x='16' y='22' font-family='monospace' font-size='16' font-weight='700' "
           "text-anchor='middle' fill='%23dcefe9'%3E%3C/%3E%3C/text%3E%3C/svg%3E")


def js_blob(value):
    """JSON that is safe inside a <script> element."""
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")


def csp(page):
    """Nothing may load or run except the exact inline script and style of this build."""
    digest = lambda tag: " ".join("'sha256-" + base64.b64encode(hashlib.sha256(m.encode()).digest()).decode() + "'"
                                  for m in re.findall(rf"<{tag}>(.*?)</{tag}>", page, re.S))
    return (f"default-src 'none'; script-src {digest('script')}; style-src {digest('style')}; font-src data:; img-src data:; "
            "base-uri 'none'; form-action 'none'")


def build():
    """Returns (standalone page, page for publishing as an Artifact). Exits with every problem found.

    claude.ai sets its own Content-Security-Policy, so the published copy leaves ours out.
    """
    layout, examples, shared = content.load_json(content.SRC / "sections.json"), content.load_examples(), content.load_shared()
    en = content.load_language("en")
    errors, languages = checks.check_structure(en, layout, examples, shared), {"en": en}
    for lang in content.LANGS:
        if lang != "en":
            languages[lang], found = checks.check_language(en, content.load_language(lang), lang)
            errors += found
    if errors:
        more = f"\n  ... and {len(errors) - 60} more" if len(errors) > 60 else ""
        raise SystemExit("Build failed:\n  " + "\n  ".join(errors[:60]) + more)
    data = {"langs": {k: v[0] for k, v in content.LANGS.items()}, "names": {k: v[1] for k, v in content.LANGS.items()},
            "layout": layout, "examples": examples, "shared": shared, "text": languages}
    script = f"window.HUB={js_blob(data)};\n{bundle.bundle_js()}"
    markup = content.read(content.SRC / "shell.html").strip()
    page = f"<title>Programming Languages Hub</title>\n<style>{bundle.bundle_css()}</style>\n{markup}\n<script>{script}</script>\n"
    if page.count("<script>") != 1 or page.count("<style>") != 1:
        raise SystemExit("The page must have exactly one <script> and one <style>")
    head = ('<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n'
            f'<meta http-equiv="Content-Security-Policy" content="{csp(page)}">\n'
            '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
            '<meta name="color-scheme" content="light dark">\n<meta name="referrer" content="no-referrer">\n'
            '<meta name="description" content="A study hub for programming languages, from internship to mid-level, in four languages.">\n'
            f'<link rel="icon" href="{FAVICON}">\n')
    published = ('<!DOCTYPE html>\n<html lang="en">\n<meta charset="utf-8">\n' + page.replace("</title>\n", f'</title>\n<meta name="claude:search" content="{SEARCH}">\n'
                 '<meta name="viewport" content="width=device-width,initial-scale=1">\n<meta name="color-scheme" content="light dark">\n', 1) + "</html>\n")
    return head + page + "</html>\n", published
