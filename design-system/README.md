# PL Hub

The visual language of the **Programming Languages Hub**: a study guide that takes a learner from Internship to Junior to Mid-level. It should feel like a well-kept engineering notebook: calm paper, precise code, and three level colours that tell you at a glance where a skill belongs.

The values in use are in [`src/styles/1-tokens.css`](../src/styles/1-tokens.css); `tokens.json` is the same list in a tool-neutral format.

## Content

- Plain, direct sentences. Explain the *why* behind each concept ("Types: rules describing which operations are valid").
- Name levels exactly: **Intern**, **Junior**, **Mid**. Never "beginner/advanced".
- Real terms of art over metaphors: runtime, bytecode, JIT, transpilation, fixtures.
- Checklists are phrased as abilities: "Can reproduce a defect before fixing it."
- A vulnerability always comes with its fix and a way to check for it.

## Foundations

- Ground is `paper`; an object (card, table, control) sits on `surface` with a `line` border. No shadows, except under the phone menu.
- `brand` teal is the only accent for interaction. Level colours are semantic: `brand` = Intern, `junior` = Junior, `mid` = Mid. Use them for pills, bars and markers, never for long text.
- `mid` also marks warnings: risky code, wrong answers, common mistakes. A word always says the same thing; colour only repeats it.
- `line` is decorative. The edges of controls use `control`, so they stay visible (3:1).
- Code sits on `code-bg` in both themes. The five `c-` colours are for syntax only.
- Type: Bricolage Grotesque for headings, Source Sans 3 for reading (70 characters a line at most), JetBrains Mono for code, counts and ids. Bricolage Grotesque has no Cyrillic, so Ukrainian headings use Manrope. The fonts are embedded in the page.
- Labels are sentence case in the reading face, not uppercase mono.
- Radius: 8px for controls, tables and code, 12px for cards, pill shape for level pills only.
- Touch targets are at least 44px on touch screens.

## Patterns

- **Page**: one part at a time. Side list (a menu below 960px), part name as the page title, numbered sections (`4.2`), then links to the previous and next part.
- **Part card**: number, name, one sentence, progress bar. Home page only.
- **Code block**: caption bar with the language and a copy button. Two blocks stand side by side when each can have 400px, otherwise they stack.
- **Risky / safer pair**: two code blocks with the words "Risky" and "Safer" and a coloured top edge.
- **Tabs**: a row of toggle buttons for choosing what to show. Focus stays on the chosen one.
- **Tip**: `brand-tint` ground, short title in `brand`. The `warn` version uses the `mid` colours.
- **Note**: `line` border and `muted` text, for caveats and sources.
- **Panel**: one `surface` card with two or three columns, used for pitfalls and for "why it works / how to check".
- **Bars**: one linear scale, the value printed next to each bar. Sizes are set by script, because the security policy allows no `style` attributes.
- **Quiz card**: answer buttons, then an explanation that receives focus.
- **Search**: a dialog with a list; arrow keys move, Enter opens.

## Rules that the tests check

- `tests/layout.js` opens every part in Chrome in four languages at 320, 390, 820 and 1440px, in both themes: nothing may stick out of the screen, and axe-core may report no WCAG 2.2 AA problem.
- Sections use `minmax(0, 1fr)` columns, so a wide child scrolls or shrinks and never widens the page.
