"""Turn src/styles, src/js and src/fonts into one <style> and one <script>, with no external tools."""
import base64
import re

from .content import SRC, read

IMPORT = re.compile(r"^import \{([^}]*)\} from '\./([\w-]+)\.js';$", re.M)
EXPORT = re.compile(r"^export (?=(?:async )?(?:function|const|let|class)\b)", re.M)
TOP_LEVEL = re.compile(r"^(?:export )?(?:async )?(function\*?|const|let|class) (\w+)(.*)", re.M)
NESTED = re.compile(r"'[^']*'|\([^()]*\)|\[[^\[\]]*\]|\{[^{}]*\}")


def top_level_names(text):
    """Names declared at the top level, including the later ones in `let a = 1, b = 2`."""
    for kind, name, rest in TOP_LEVEL.findall(text):
        yield name
        while kind in ("const", "let") and NESTED.search(rest):
            rest = NESTED.sub("", rest)
        if kind in ("const", "let"):
            yield from re.findall(r", *(\w+)(?= *[=,;])", rest)


def bundle_js(entry="main"):
    """Join ES modules into one scope, dependencies first.

    The modules keep to a small subset of the syntax, so that this stays simple and the sources still run as they are
    in Node and in editors: `import {a, b} from './x.js';` on one line, `export` in front of a declaration, no renaming,
    no default exports, and no top-level name used twice across modules.
    """
    done, out, owner = set(), [], {}

    def add(name, chain=()):
        if name in chain:
            raise SystemExit(f"src/js: import cycle {' -> '.join((*chain, name))}")
        if name in done:
            return
        text = read(SRC / "js" / f"{name}.js")
        for names, dep in IMPORT.findall(text):
            add(dep, (*chain, name))
            exported = set(re.findall(r"^export (?:async )?(?:function|const|let|class) (\w+)", read(SRC / "js" / f"{dep}.js"), re.M))
            unknown = {n.strip() for n in names.split(",") if n.strip()} - exported
            if unknown:
                raise SystemExit(f"src/js/{name}.js: {dep}.js does not export {sorted(unknown)}")
        body = EXPORT.sub("", IMPORT.sub("", text)).strip()
        if re.search(r"^\s*(import|export)\b", body, re.M):
            raise SystemExit(f"src/js/{name}.js: unsupported import or export syntax (see tools/hubbuild/bundle.py)")
        for top in top_level_names(text):
            if top in owner:
                raise SystemExit(f"src/js: '{top}' is declared in both {owner[top]}.js and {name}.js")
            owner[top] = name
        done.add(name)
        out.append(f"/* ---- {name}.js ---- */\n{body}\n")

    add(entry)
    unused = {p.stem for p in (SRC / "js").glob("*.js")} - done
    if unused:
        raise SystemExit(f"src/js: never imported: {sorted(unused)}")
    return "(() => {\n'use strict';\n" + "\n".join(out).replace("</", "<\\/") + "})();\n"


# family, file stem, weight range. Each file covers the subset named in its file name.
FONTS = [("Bricolage Grotesque", "bricolage-grotesque", "500 700"), ("Manrope", "manrope", "600 800"),
         ("JetBrains Mono", "jetbrains-mono", "400 600"), ("Source Sans 3", "source-sans-3", "400 700")]
RANGES = {
    "latin": "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
    "latin-ext": "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF",
    "cyrillic": "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116",
}


def font_css():
    """Fonts are embedded: the page makes no requests at all, and works offline."""
    css = []
    for family, stem, weight in FONTS:
        for p in sorted((SRC / "fonts").glob(f"{stem}.*.woff2")):
            data = base64.b64encode(p.read_bytes()).decode()
            css.append(f'@font-face{{font-family:"{family}";font-weight:{weight};font-display:swap;'
                       f"src:url(data:font/woff2;base64,{data}) format(\"woff2\");unicode-range:{RANGES[p.name.split('.')[1]]}}}")
    return "\n".join(css)


def bundle_css():
    return "\n".join(f"/* ---- {p.name} ---- */\n{read(p).strip()}" for p in sorted((SRC / "styles").glob("*.css"))) + "\n" + font_css() + "\n"
