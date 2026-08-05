# ADR-0002: Vanilla static webapp (no SPA framework in foundation)

Date: 2026-08-05
Status: accepted
Decision owner: System Architect

## Context

Requirement: hyper-simple, deployable from any browser-capable device, near-zero cost.

## Decision

- Foundation UI is **vanilla HTML/CSS/JS** under `web/`.
- No React/Vue/Svelte/Webpack until a later ADR proves necessity.
- Optional local Python registry for Rapid R&D (`registry/server.py`).
- Production static deploy via Netlify / GitHub Pages.

## Alternatives considered

1. React + Vite — deferred (heavier; Netlify-friendly but not "hyper simple").
2. Python-only server-rendered — rejected for client image vault + offline capability.

## Consequences

- SOL 5.6 implements features in small JS modules.
- Adding a framework requires a new ADR and migration plan.

## Verification

- `web/index.html` opens via `python3 -m http.server` with no build step.
