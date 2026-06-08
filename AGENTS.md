# AI4Devs Videogame Repository — Agent Instructions

## Project overview
Student exercise repo where each game lives in its own folder: `<gameName>-<Initials>/`. Every game is a **self-contained HTML file** (vanilla JS + CSS, or a CDN-loaded framework). No build step, no bundler. Open `index.html` in a browser.

- Root `index.html` — game selector; update the `<ul>` list when adding a new game.
- `styles.css` — root-level styles for the game-selector page only.
- `index-videogames.py` — helper script for listing games (not a build tool).
- See [README.md](README.md) for full exercise instructions (EN + ES).

## Adding a new game
1. Create `<gameName>-<Initials>/` folder.
2. Place `index.html` (self-contained) and `prompts.md` inside it.
3. Add an `<li><a href="<gameName>-<Initials>/index.html">…</a></li>` entry in the root `index.html`.

## Conventions
| Rule | Detail |
|------|--------|
| **Single-file games** | All HTML/CSS/JS in one `index.html`; inline `<style>` and `<script>`. External resources via CDN only. |
| **No build toolchain** | No `npm install`, no webpack/vite. If React is used, load via CDN (e.g. `unpkg`, `esm.sh`). |
| **No committed secrets** | `.gitignore` already excludes `.env`; never hardcode tokens. |
| **prompts.md required** | Each game folder must have a `prompts.md` documenting the AI prompts used. |
| **Browser target** | Chrome, Firefox, Safari — test before finalising. |

## audit-centinel-LJQR game — key design rules
- **SOC console aesthetic**: dark terminal palette (`#0a0e1a` bg, `#00ff88` primary, `#ff4444` danger, amber/violet for payloads).
- **Architecture**: `THREATS[]`, `DEFENSES[]`, `resolveThreat()`, and `AttackScene` must stay **decoupled** — add content by editing data arrays, never by touching animation logic.
- **No offensive content**: no real payloads, no executable commands, conceptual-only threat descriptions.
- `resolveThreat()` signature: `(threat, defenses) → { result: 'mitigated'|'contained'|'breach', … }`.
- `AttackScene` props: `nodes` (position%, icon, label) + `steps` (src→dst, type, narrative, fallenNode).

## Useful commands
```bash
# Serve locally (no install required)
python3 -m http.server 8080
# Then open http://localhost:8080
```

## Do NOT
- Add `node_modules/`, lock files, or build artifacts to the repo.
- Modify `snake-EHS/` (reference implementation — keep untouched).
- Copy documentation that already exists in [README.md](README.md); link to it instead.
