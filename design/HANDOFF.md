# Design handoff

Read this first, human or AI. Update it when you stop.

- Where things live: `PHILOSOPHY.md` (rules), `tokens.json` (values), `palette.md` and `palette.png` (color card), `DECISIONS.md` (why).
- Change colors or radii: run `python design/palette.py generate`, then `check`. Do not hand-edit generated files.
- No Python: edit `tokens.json` by hand, keep the rules in `PHILOSOPHY.md`, and say so in `DECISIONS.md`.
- Switching between human and AI: no tool-specific state is kept here. Everything is plain text plus one PNG.
- Open questions: none.
