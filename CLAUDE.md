# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

Student exercise repo where each game lives in `<gameName>-<Initials>/`. Every game is a **self-contained `index.html`** — vanilla JS/CSS inline, or a CDN-loaded framework (React via `unpkg`/`esm.sh`). No build step, no package manager.

## Running locally

```bash
python3 -m http.server 8080
# Open http://localhost:8080
```

## Adding a new game

1. Create `<gameName>-<Initials>/` with `index.html` (self-contained) and `prompts.md`.
2. Add `<li><a href="<gameName>-<Initials>/index.html">…</a></li>` to the root `index.html` `<ul>`.
   - Alternatively, run `python3 index-videogames.py` to regenerate `index.html` from folder structure automatically (but verify the output — it strips game names at the first `-`).

## Constraints

- All game logic/styles must be inline in a single `index.html`; no external local files.
- `snake-EHS/` is the reference implementation — do not modify it.
- `index-videogames.py` is marked "NO TOCAR" by repo owners — do not edit it.

## audit-centinel-LJQR architecture

React game loaded via CDN with a SOC console aesthetic. Key invariants:
- `THREATS[]` and `DEFENSES[]` are data arrays — add content there, never in animation/rendering logic.
- `resolveThreat(threat, defenses)` → `{ result: 'mitigated'|'contained'|'breach', … }` — keep this signature stable.
- `AttackScene` takes `nodes` (position%, icon, label) + `steps` (src→dst, type, narrative, fallenNode) — only those props.
- Palette: `#0a0e1a` bg, `#00ff88` primary, `#ff4444` danger.
