# SchemaScope

Paste your Django `models.py`, get an interactive **entity-relationship diagram** — draggable
model cards, colored relationship edges (FK / 1:1 / M2M) with cardinalities and `on_delete`,
ghost cards for models defined in other apps, and one-click **Mermaid export** for GitHub/Notion.
Fully front-end (the parsing happens in the browser — your code never leaves the page), built
with Vite + React + Tailwind, with dark and light modes.

## What it does

- **Parses Django models in the browser** — no Python runtime. Handles `ForeignKey`,
  `OneToOneField`, `ManyToManyField` (including multi-line definitions), string targets like
  `"orders.Order"`, `"self"` relations, and `USER` / `settings.AUTH_USER_MODEL` conventions.
- **Draws an interactive ERD** — drag cards to arrange, pan the canvas, scroll to zoom, Fit to
  frame everything.
- **Shows the details that matter** — relation color per kind, `1`/`N` cardinalities on each end,
  the `related_name` (or field name) and `on_delete` on the edge, dashed edges for nullable
  relations and external targets.
- **Ghost cards** — targets that aren't defined in the pasted source (another app's model, the
  auth user) appear as hatched "defined elsewhere" cards so the graph stays complete.
- **Mermaid export** — generates an `erDiagram` block you can paste into GitHub, Notion, or
  mermaid.live.

## How it works

```
models.py text ──▶ parseDjango ──▶ { entities, edges } ──▶ gridLayout / cardHeight ──▶ <Canvas/>
                    (src/lib/parser.js)                     (src/lib/geometry.js)
                                                 └──▶ buildMermaid (src/lib/mermaid.js)
```

1. **Parse** (`src/lib/parser.js`) — a line-oriented scanner finds `class X(Base):` blocks,
   collects field assignments (joining multi-line parentheses via a quote-aware depth scan,
   skipping `class Meta`), and classifies each field. Relation fields record their kind, target,
   `related_name`, `on_delete`, and nullability. Unknown targets become ghost entities.
2. **Layout** (`src/lib/geometry.js`) — cards are sized from field counts and placed on a square
   grid; `borderPoint` computes where each edge meets a card's border so lines attach cleanly.
   Relation colors are **CSS variables** (`--fk`, `--o2o`, `--m2m`) so edges re-theme.
3. **Render** (`src/components/Canvas.jsx`) — an absolutely-positioned "world" div holds the SVG
   edge layer, HTML label chips, and the draggable cards; pan/zoom is a translate+scale on the
   world. `App.jsx` owns state and the pan/zoom/drag handlers.

### Theming

Colors live as CSS custom properties in `src/index.css` — `.dark` carries the original
SchemaScope palette, `:root` (light) is a tuned equivalent. `tailwind.config.js` maps them to
semantic utilities (`bg-card`, `text-ink`, `border-line2`, …), and the diagram (edges, badges,
legend) reads the same variables, so everything re-themes together. The `useTheme` hook persists
your choice to `localStorage` and follows the OS preference on first load.

## Project structure — where things are

```
doan-schema-scope/
├── index.html                # entry HTML; loads Bricolage Grotesque / JetBrains Mono
├── package.json              # yarn scripts + deps
├── vite.config.js
├── tailwind.config.js        # class dark mode, semantic tokens, font families
├── postcss.config.js
└── src/
    ├── main.jsx              # React entry
    ├── App.jsx               # state + orchestration: generate, fit, pan/zoom, node drag
    ├── index.css             # Tailwind layers + dark/light variables + grid/ghost styles
    ├── hooks/
    │   └── useTheme.js        # persisted, OS-aware dark/light toggle
    ├── lib/                   # pure logic (no React) — unit-testable
    │   ├── parser.js          # parseDjango: models.py text → { entities, edges }
    │   ├── geometry.js        # card sizing, grid layout, border anchor math, rel colors
    │   ├── mermaid.js         # buildMermaid: nodes+edges → erDiagram text
    │   └── sample.js          # the starter sample models
    └── components/
        ├── Header.jsx         # logo, stats, Fit / Export, theme toggle
        ├── ThemeToggle.jsx    # sun/moon switch
        ├── EditorPanel.jsx    # models textarea, Generate/Clear, error display
        ├── Canvas.jsx         # edges SVG + labels + draggable cards + legend + zoom
        └── MermaidModal.jsx   # export dialog with copy (incl. clipboard fallback)
```

## Getting started

Requires Node 18+.

```bash
yarn install     # install dependencies
yarn dev         # start the dev server (Vite prints a local URL)
yarn build       # production build into dist/
yarn preview     # preview the production build
```

> `node_modules` isn't included — that's normal. `yarn install` regenerates it from
> `package.json`.

## Notes & limitations

- **Fully front-end** — nothing is uploaded; parsing runs entirely in your browser tab.
- The parser is a pragmatic scanner, not a full Python AST: it covers standard `models.py`
  patterns (including multi-line fields and Meta blocks) but won't follow dynamic field
  factories or metaclass tricks.
- Code style: every function is a `const` arrow with explicit semicolons; diagram logic lives in
  `src/lib` and is imported by thin components.
