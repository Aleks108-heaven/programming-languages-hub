# Programming Languages Hub

A study hub that takes a learner from **internship** to **junior** to **mid-level** developer by comparing programming languages. It covers how languages work, the same tasks in eleven languages, **vulnerabilities with risky and safer code**, SQL, testing, a structured learning path, quizzes and exams. **The whole app is available in English, Ukrainian, Polish and Spanish.**

Everything is one page, `index.html`: plain HTML, CSS and JavaScript with no framework. It makes no network requests, so it also works offline.

## Run it

You can open `index.html` directly from disk. To rebuild it and serve it locally, you need Python 3.9 or newer and nothing else:

```sh
python serve.py
```

This builds `index.html`, starts a server at <http://127.0.0.1:8000/> and opens it in your browser. Press Ctrl+C to stop it.

| Option | Effect |
| --- | --- |
| `--port 9000` | Use another port |
| `--no-build` | Serve the existing `index.html` without rebuilding |
| `--no-open` | Don't open a browser tab |

**Online:** <https://aleks108-heaven.github.io/programming-languages-hub/>. The site is updated after every merge into `main`, once all checks have passed.

## What's inside

46 sections in ten parts. One part is shown at a time; links such as `#sql` or `#vulnlab` open the right one.

| Part | Contents |
| --- | --- |
| 1. Foundations | What a language is, languages vs. tools vs. frameworks, how code gets executed |
| 2. Ideas that transfer | Core concepts, type systems, memory models, concurrency models |
| 3. Languages | Twelve languages and where they fit, **ten tasks in eleven languages** (one of them is a test) with a side-by-side view, a comparison of any three languages, **guides “from a language you know to a new one”**, **a “what does this code print?” quiz**, **latest versions and security fixes**, popularity, how to choose |
| 4. Vulnerabilities and safe code | OWASP Top 10:2025, the top ten of the CWE Top 25 2026, **twelve vulnerabilities in up to nine languages**, **twelve “find the vulnerable line” tasks**, pitfalls and tools for 12 language groups |
| 5. SQL and databases | Core skills, examples, dialects |
| 6. Testing and AI assistants | The QA view, test design with two small calculators, bug reports, working with AI assistants |
| 7. Career path | Checklists for each level, a five-phase plan, projects, common mistakes |
| 8. Role modules | Lessons, a quiz and an exam for internship, junior and mid-level |
| 9. Check yourself | Self-check, final exam (20 questions, pass mark 70%), missed questions that come back after 1, 3 and 7 days |
| 10. Reference | Glossary, five cheat sheets, documentation and practice sites, **moving your progress to another device** |

Search everything with **Ctrl+K** (Cmd+K on a Mac) or **/**. The home page shows your progress.

Ticks, scores, solved tasks, read marks, theme and language are saved in your own browser (`localStorage`). Nothing is sent anywhere. To continue on another device, save your progress to a file in part 10 and open it there; the two sets of results are joined. **Clear my progress on this device**, at the end of part 10, deletes them.

## Project structure

```
index.html              the app (generated: do not edit by hand)
build.py                checks the translations and builds index.html
serve.py                builds, then serves the app on 127.0.0.1
src/
  shell.html            app bar, contents list and search dialog
  sections.json         parts and the order of their sections
  content/<language>/   ui.json (buttons, labels), sections/*.html, data/*.json (tables, quizzes, checklists)
  shared/               facts with no words to translate: versions, rankings
  examples/             every code example as a real file: tasks, output, vulns, findbug, pitfalls, roles, sql
  js/                   ES modules, one job each
  styles/               1-tokens to 6-print, joined in that order
  fonts/                the embedded fonts and their licences (SIL OFL 1.1)
tools/hubbuild/         the build: content, checks, bundle, page
tools/check_examples.py runs or compiles every code example
tools/update_facts.py   updates language versions, support dates and the list of exploited flaws
tests/                  see below
design-system/          design tokens and patterns
Programming-Languages-Learning-Map-Expanded.md   the guide as one Markdown document, in English
```

## Edit the content

1. Change the English file in `src/content/en/` first, then the same place in `uk/`, `pl/` and `es/`.
2. Run `python build.py`.

The build writes nothing if a translation differs from English in structure. It lists every problem: a missing section, question, table row or `{placeholder}`, a different correct answer, a changed link or element id, a translated shell command. In a translation, `null` means "same as English" (used for links).

A quiz question is the question, the answers, the position of the correct answer counting from 0, and the explanation:

```json
["Question?", ["Answer A", "Answer B", "Answer C", "Answer D"], 2, "Explanation shown after answering."]
```

Add new questions at the end of a list. Saved progress refers to questions by position.

**To add a code example in another language**, add a file such as `src/examples/tasks/sum-evens/ruby.rb`. A vulnerability needs two files, `ruby.bad.rb` and `ruby.good.rb`. The comments `[show]` and `[/show]` mark the part that the page shows.

**To add an interface language**, copy `src/content/en/` to a new folder, translate it, and add one line to `LANGS` in `tools/hubbuild/content.py`. The embedded fonts cover Latin and Cyrillic.

## Tests

```sh
python build.py --check                                   # translations agree, index.html is up to date
python -m unittest tests.test_build tests.test_facts tests.test_vulns   # build, server, fact updater, vulnerability examples
node --test tests/unit.test.js                            # search, storage, highlighting (Node 22.7 or newer)
python tools/fetch_libs.py libs-folder                    # optional: libraries for a few examples; then set HUB_LIBS to that folder
python tools/check_examples.py                            # code examples, for the toolchains you have

npm ci --prefix tests --ignore-scripts
node tests/smoke.js                                       # behaviour of the whole page
node tests/layout.js                                      # Chrome: layout, security policy, accessibility
```

`.github/workflows/ci.yml` runs all of them for every push and pull request, and then puts the page from `main` on GitHub Pages. `.gitlab-ci.yml` runs the ones that need neither Chrome nor compilers.

## Keeping it current

Two bots propose changes as pull requests. Neither can merge them.

- **Update facts** (`.github/workflows/freshness.yml`) runs every Monday. It compares versions, support dates and CISA's list of exploited flaws with their sources, rebuilds and tests the page, and opens a pull request. Start it by hand from the Actions tab, or run `python tools/update_facts.py` on your computer.
- **Dependabot** (`.github/dependabot.yml`) proposes new versions of the GitHub actions and the test tools, a week after they come out.

Scheduled runs begin once the files are on the default branch. Also turn on **Settings > Actions > General > Allow GitHub Actions to create and approve pull requests**, or the first bot can't open one.

The bots don't write texts. When a language gets a new version line, such as Python 3.16, the report says so: describe it in `data/fresh.json` in every language, then set `line` and `notes` in `src/shared/languages.json`. C++ is always updated by hand.

## Security

- **Content-Security-Policy.** The page carries a policy with the hashes of its one script and one style. Nothing else can run or load: no inline handlers, no `style` attributes, no requests. `serve.py` sends the same policy as a header and also forbids framing.
- **No third parties.** Fonts are embedded. Earlier versions loaded them from Google Fonts, which told Google the address of every visitor.
- **Stored data is not trusted.** Values read from `localStorage` are checked before use, and the address after `#` is only used to look up a section.
- **The local server** listens on 127.0.0.1 and serves only the page. Every other path returns 404.
- **CI** has read-only permissions (only the job that updates the site may change it), actions pinned to commits and test tools pinned to versions, installed without their install scripts.
- The vulnerability examples are for learning to defend. Use them only on your own code or a training site.

## What has been checked, and what has not

Checked on 1 January 2027:

- The task examples in Python, TypeScript and Java were run locally; Kotlin, C#, Go, Rust, C++, Swift and Ruby were run on godbolt.org (one Kotlin example locally); PHP was run in a WebAssembly build.
- `tests/test_vulns.py` shows for Python, JavaScript and the Java deserialization filter that the risky version gives way and the safer one holds. The Java, C# and Go pairs were compiled, and most PHP pairs were run by hand.
- Language versions, the Stack Overflow survey 2026, TIOBE, OWASP Top 10:2025 and CWE Top 25 2026 were read on that day. GitHub Octoverse 2026 figures come from press reports.

Not checked:

- The PHP example that starts two processes was parsed but not run. Linux and macOS commands in the terminal cheat sheet were not run.
- Translations were written with AI assistance and have not been reviewed by native speakers.
- No test with a real screen reader, and none in Firefox or Safari.
