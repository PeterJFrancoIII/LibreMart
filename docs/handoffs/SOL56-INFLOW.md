# SOL 5.6 Inflow Brief — LibreMart

**Audience:** GPT SOL 5.6 (Cursor Auto Agent implementer)  
**Date:** 2026-08-05  
**Mode:** Execute against locked contracts. Do not re-architect.

---

## MISSION

Ship the hyper-light peer marketplace UI + client logic on the foundation already installed. Registry stays description-only. Images stay on devices.

## STATE

- Known: ADRs 0001–0005 accepted; schemas in `docs/contracts/`; shell UI in `web/`; local registry stub in `registry/`.
- Unknown: live donation URLs; real OAuth apps.
- Blocked: none for UI/sort/image-vault slices.

## PLAN (ordered slices)

1. **Feed + eBay sort/filter** — wire `web/js/sort-filter.js` to sample/registry data; Marketplace-like grid.
2. **Sell flow + Image Vault** — hash files, IndexedDB store, publish hash-only listings.
3. **Identity stubs UI** — attach stub social proofs to seller profile.
4. **Donations page polish** — config-driven links only.
5. **Netlify deploy wiring** — static `web/` + optional function later.

## SCOPE

Allowed:

- `web/**`
- `registry/**` (only if publish/list needs fix)
- `tests/**`
- `docs/handoffs/**`, `docs/ai/ai-decision-log.md` (after durable changes)

Forbidden without human approval:

- Adding React/Vue/etc.
- Uploading image bytes to registry or Netlify Blobs
- Real OAuth credentials / payment processors
- New paid services

## VERIFY

```bash
python3 -m http.server 8080 --directory web
python3 registry/server.py
python3 -m unittest discover -s tests -p 'test_*.py'
```

Manual:

1. Create listing with 2 photos → registry JSON has `imageHashes` only.
2. Sort by price / newest / condition works.
3. Filter by category + price range works.
4. Donations page shows config links.

## RISKS

- Drift into central media storage “to make thumbnails work”.
- Overbuilding chat/escrow/payments.
- XSS via `innerHTML` on listing descriptions — use textContent.

## HANDOFF FORMAT

Update `docs/handoffs/YYYYMMDD-HHMM-topic.md` with FINDING / EVIDENCE / RISK / NEXT.

## Product UX targets

- Visual: simple Marketplace-like browse/sell (not a dashboard).
- Sort/filter: match `docs/contracts/sort-filter.schema.json`.
- Brand: **LibreMart** — open-source, crowd-funded competitor positioning on home + donate.
- Keep CSS light; avoid purple-gradient AI-slop aesthetics (see user frontend rules).
