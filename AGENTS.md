# Agent Operating Rules

## Prime directive

Build LibreMart's current objective with maximum verified progress and minimum drift. Prefer boring, tiny, free-to-run solutions.

## Required loop

1. Read `MISSION.md`.
2. Read `docs/specs/current-objective.md`.
3. Read relevant ADRs in `docs/adr/`.
4. State allowed and forbidden files.
5. Plan before editing.
6. Implement one small slice.
7. Run verification.
8. Update `docs/handoffs/` and decision log when durable knowledge changes.

## Incoming implementer (GPT SOL 5.6)

Start at `docs/handoffs/SOL56-INFLOW.md`. Do not invent new persistence for images. Do not add frameworks without an ADR.

## Commands

- Install: none (static web); `python3 -m pip install -r registry/requirements.txt` only if running local registry
- Dev (static): `python3 -m http.server 8080 --directory web`
- Dev (registry): `python3 registry/server.py`
- Test: `python3 -m unittest discover -s tests -p 'test_*.py'`
- Typecheck: N/A (foundation is JS + Python without typed toolchain)
- Lint: keep files small; no mandatory linter yet
- Build: none — deploy `web/` as static site
- Deploy hint: `npx netlify deploy --dir=web` (after link)

## Architecture invariants

1. Registry stores **descriptions + content hashes only** — never image/video bytes.
2. Image bytes live in the seller's browser IndexedDB (or future peer relay per ADR).
3. Webapp stays hyper-light: vanilla HTML/CSS/JS unless ADR approves otherwise.
4. Crowd-funding via donations — no paid core dependency.
5. Social providers verify **existence**, not platform moderation rights.

## Risk classes

- **Green:** docs, tests, isolated UI copy, local-only scripts.
- **Yellow:** registry schema, sort/filter contracts, shared components, dependencies.
- **Red:** auth, OAuth credentials, donations rails, permissions, secrets, production infra, PII.

Red changes require explicit human approval before edits and before merge.

## Communication

Use terse, evidence-first updates. Preserve exact code, paths, commands, and errors.
