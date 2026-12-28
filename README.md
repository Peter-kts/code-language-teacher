# code-language-teacher

A browser IDE for learning programming languages and LeetCode patterns: write code, watch it visualized live, and look up syntax as you go.

## Run it

```sh
npm install
npm run dev
```

Open the printed URL. Your code runs entirely in your browser, in Python, JavaScript, PHP or SQL (pick one with the switch in the top bar). **Interview** in the same switch opens practice for remote technical interviews.

The **Ask Claude** chat needs an Anthropic API key, which stays on the server side and never reaches the browser. Copy `.env.example` to `.env` and paste your key after `ANTHROPIC_API_KEY=`, then restart `npm run dev`. `.env` is git-ignored, so the key is never committed.

**Deploy to Vercel:** import the GitHub repo at vercel.com/new (it detects Vite), add `ANTHROPIC_API_KEY` under Settings → Environment Variables, and deploy. `api/chat.mjs` runs the chat; every push to `main` redeploys.

**Keep strangers off your API key:** also set `CHAT_PASSWORD` (any passphrase) in the same place and redeploy. The chat and the interview feedback then ask for it once per browser; without it, the server refuses to call Claude. The editor and visualizer stay open to everyone, since they cost nothing.

For a production build on your own server: `npm run build && ANTHROPIC_API_KEY=... npm start` (serves on port 8787, or `PORT`).

## How it works

- **Editor:** Monaco (the editor inside VS Code), bundled locally. `src/monaco.ts` imports the editor features behind VS Code's shortcuts one by one, since the bare editor API has none of them.
- **Running Python:** [Pyodide](https://pyodide.org) runs real CPython in a Web Worker (`src/runner/pyodide.worker.ts`), so a runaway loop never freezes the page. The runtime is copied from `node_modules` into `public/pyodide` on install.
- **Running JavaScript:** the JavaScript switch runs your code in its own Web Worker (`src/runner/js.worker.ts`). Browsers have no line-by-line hook like `sys.settrace`, so `src/js/instrument.ts` parses the code with [acorn](https://github.com/acornjs/acorn) and rewrites it to report on itself: a call before every statement hands over a way to read each variable in scope, and each part of an assignment records its value. `src/js/runtime.ts` turns those reports into the same trace the Python tracer makes, so the visualizer, history and console work the same for both. Code runs in strict mode, and `for (const n of nums)`, `nums[i]` and `for (const [i, n] of nums.entries())` get the same pointer arrows as their Python versions. Each problem has a starter in both languages.
- **Live updates:** 300ms after you stop typing, the code is parsed. A syntax error gets a red squiggle and the last good visual stays up; otherwise the code runs and the visual redraws. Runs are capped at 2000 steps, and a run stuck on one slow line is stopped after 5 seconds.
- **Tracing:** `src/python/tracer.py` runs the code under `sys.settrace` and records the variables at every line. It also reads the code to find pointers:
  - `for n in nums` puts an arrow labeled `n` under the current box (duplicates are handled, because the loop is rewritten to count its position).
  - `for i in range(len(nums))`, `for i, n in enumerate(nums)` and any `nums[i]` put an arrow labeled `i` under box `i`, which also covers two-pointer code like `l` and `r`.
- **Visuals:** lists and tuples are drawn as boxes with indexes and pointer arrows (`src/viz`). Step through the run with the slider or Play; the current line is highlighted in the editor.
- **What a change is made of:** the tracer also rewrites each assignment so every part of its right-hand side records its value as the line runs. For `total += n + ages["test"]` the badge on `total` reads `+16 = 4 + 12`, the `ages` row it read turns amber with `12 → total`, and the editor lights up exactly `n` and `ages["test"]` (`src/viz/changes.ts`). What changed is green, and what it was made from is amber.
- **Problems:** LeetCode-style problems live in `src/problems/problems.ts` (15 of them, from warm-ups to Medium, picked from a dropdown grouped by difficulty). The tracer calls your function with the selected test case so the visual walks through its body, dicts are drawn as key/value tables with new entries highlighted, and every test case is run to show pass/fail. Hints reveal one at a time, and "Concepts" chips open the glossary entries a problem uses; each glossary entry links back to the problems that practice it.
- **Ask Claude:** a chat panel (`src/chat`) that streams answers from `server/chat.mjs`, which calls the Claude API with your current code and problem as context. Code blocks in answers have an Insert button. The same handler runs inside the Vite dev server and the production server (`server/index.mjs`).
- **Glossary:** built-in Python and JavaScript terms with examples and an Insert button (`src/syntax/cards.ts` and `jsCards.ts`) that work without an API key. The panel shows the selected language's set. Each entry is tagged by topic, learning-path level and the question it answers, and the panel can group by any of the three. Hovering a built-in in the editor (`len`, `enumerate`, `Math.max`, `nums.reduce`, `new Map`) explains it and links to its glossary entry (`builtins.ts`, `jsBuiltins.ts`). Problem statements, hints and concept chips have wording for each language where the two differ.
- **SQL:** the SQL button opens its own workspace (`src/sql`), for the SQL that interviews ask: joins of every kind, GROUP BY and HAVING, subqueries, CTEs, window functions, NULLs, text and dates, and classics like second highest salary or top N per group. [sql.js](https://sql.js.org) (SQLite compiled to WebAssembly) runs in a Web Worker (`sql.worker.ts`), and every run builds a fresh in-memory database from the problem's tables. SQL has no lines to step through, so `stages.ts` cuts the query at its top-level clauses and rebuilds one smaller query per stage, in the order SQL runs them (WITH, FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT); the stepper shows the rows at each stage, with GROUP BY as color bands and HAVING marking dropped groups. For a join, the two tables are drawn side by side with a line between each matching pair of rows, and unmatched rows are marked kept-with-NULLs or dropped depending on the join type. The 44 problems (`problems.ts`) each have edge-case tests whose expected results come from running the worked answer on the same tables, so they can't drift; results are compared as sets unless the problem asks for an order. The SQL glossary (`cards.ts`) and keyword hovers (`keywords.ts`) note where MySQL or Postgres spell something differently.
- **Both languages, every feature:** anything added should work in Python and JavaScript alike; a gap in either counts as a bug.
- **Interview practice:** the Interview button opens three exercises that copy a remote technical interview (`src/practice`). *Video answers* shows a question, gives a minute to think, then records one take on camera. *Repo task* is a small TypeScript project to download and solve in your own editor with any AI tools; `npm run score` inside it checks the work (tests, types, size of the change, whether the new tests really fail on the old code, and hidden edge cases) and writes a report to drop back into the page. *Walkthrough* records the screen while you explain the change, then asks follow-up questions. For the recorded parts you score yourself first. Claude can then score the same rows from what you said, and review the diff (`server/practice.mjs`, mounted at `/api/practice`), quoting what you gave it; a quote that isn't really there is dropped. Recordings stay in the tab and are never uploaded; scores and notes are kept in `clt.practice.v1`. The repos live in `practice-tasks/`; run `npm run practice-tasks` after changing one to rebuild the zips in `public/practice/`.
- **Daily pixel backgrounds:** a new animated pixel-art scene sits behind the app each day (summer park, fantasy town, Halloween night, beach day, lantern festival, winter village, bunny meadow; 31 October is always Halloween). They are drawn as code with [pxl](https://github.com/augusto-scarvalho/claude-pxl): the sources are in `art/backgrounds/` (one `.px.js` file per scene, plus shared people and helpers), and `npm run backgrounds` renders them to `public/backgrounds/*.gif`, which are committed so the app's build never needs pxl. `src/backgrounds/` picks the day's scene, sizes it to whole screen pixels so it stays crisp, and dims it; the panes frost lightly over it so it shows through. The picture button in the header switches back to the galaxy (remembered in `clt.background.v1`), and `?bg=beach` (any scene id) previews one scene.
- **Galaxy theme:** `src/galaxy/GalaxyBackground.tsx` draws `public/galaxy.webp` with a WebGL shader behind the app. The mouse swirls and lights the nebula, pushes stars aside and leaves ripples. Touch devices get a slow drift, and reduced-motion users get a still image. The panes are tinted glass over it (`src/styles.css`), and Monaco uses a matching `galaxy` theme (`src/monaco.ts`).
- **Paper design:** the page button in the header (or the D key) swaps the whole look for a printed-page one: cream paper, black ink, flat spot colors, square corners, and its own typefaces (Big Shoulders, IBM Plex Serif, IBM Plex Mono). A theme only recolors the app; a design also changes fonts, shapes and layout, so it is a separate on/off switch (`src/layout/design.ts`, remembered in `clt.design.v1`). All of its rules live in `src/paper.css` under `data-design="paper"`, so with it off the classic stylesheet and its themes are untouched, and the theme you had comes back when you turn it off. Green still means changed and amber still means read.

## Keyboard shortcuts

Press `?` (or the keyboard button in the header) for the full list. The editor has VS Code's own shortcuts: Ctrl+/ to comment, Ctrl+F to find, Ctrl+D for the next match, Alt+↑/↓ to move a line, F1 for every command, and so on. On top of those:

- **Ctrl+Enter** plays or pauses the run, and **Alt+.** / **Alt+,** step forward and back (add Shift for the last and first step). These work while you type.
- When you're not typing in the editor, **Space** plays or pauses, **→ / ←** step, and **Home / End** jump to the first and last step.
- **Ctrl+I** jumps to Ask Claude and back, and **Esc** in the chat box returns to the code.
- **Ctrl+S** no longer opens the browser's Save Page dialog, since the code already runs as you type.

On a Mac, use ⌘ for Ctrl and ⌥ for Alt. The keys are defined in `src/shortcuts.ts`.

## Tests

```sh
npm run test:py   # tracer tests (needs python3)
npm test          # TypeScript unit tests
npm run build     # typecheck + production build
```
