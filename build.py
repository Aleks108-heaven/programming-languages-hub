"""Build index.html from src/.

    python build.py                 # check every translation and write index.html
    python build.py --check         # also fail if the committed index.html was out of date (used in CI)
    python build.py --publish OUT   # also write a copy for publishing as an Artifact on claude.ai

Needs Python 3.9 or newer and nothing else. The steps are in tools/hubbuild/.
"""
import argparse
from pathlib import Path

from tools.hubbuild import content, page

OUT = Path(__file__).resolve().parent / "index.html"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--publish", type=Path, metavar="OUT")
    args = ap.parse_args()
    standalone, published = page.build()
    fresh = OUT.exists() and content.read(OUT) == standalone
    OUT.write_text(standalone, encoding="utf-8", newline="\n")
    print(f"wrote {OUT.name} ({len(standalone.encode()) / 1024:,.0f} KB; languages: {', '.join(content.LANGS)})")
    if args.publish:
        args.publish.write_text(published, encoding="utf-8", newline="\n")
        print(f"wrote {args.publish}")
    if args.check and not fresh:
        raise SystemExit("index.html was out of date. Run 'python build.py' and commit the result.")


if __name__ == "__main__":
    main()
