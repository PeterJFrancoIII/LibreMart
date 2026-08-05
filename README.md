# LibreMart

Open-source, crowd-funded peer marketplace. **Facebook Marketplace-style browse/sell** with **eBay-depth sorting**. Photos stay on sellers' devices. The server is a **description registry only**.

> Your photos. Your device. Shared listings without a media warehouse.

## Why

Corporate marketplaces gate what people can exchange. LibreMart is the lightweight, public alternative: self-sufficient, near-zero cost, and crowd-funded.

## Architecture (locked)

| Layer | Role |
|---|---|
| `web/` | Static PWA-ready UI (vanilla HTML/CSS/JS) |
| IndexedDB image vault | Listing photo bytes on the seller's device |
| `registry/` | Thin JSON registry — titles, prices, facets, **SHA-256 image hashes only** |
| Donations | External sponsor/crypto links — no payment processor required |

See `docs/architecture/system-map.md` and `docs/adr/`.

## Quick start

```bash
# Terminal 1 — registry (optional for shared discovery)
python3 registry/server.py

# Terminal 2 — webapp
python3 -m http.server 8080 --directory web
```

Open http://127.0.0.1:8080

Without the registry, the app still runs using sample + localStorage fallback.

## Tests

```bash
python3 -m unittest discover -s tests -p 'test_*.py'
```

GitHub Actions template (copy into `.github/workflows/ci.yml` when your token has `workflow` scope): `docs/ci/github-actions.ci.yml`

## Deploy ($0 path)

```bash
npx netlify deploy --dir=web
# or GitHub Pages from /web
```

`netlify.toml` publishes `web/`.

## Agent / SOL 5.6 handoff

1. Read `MISSION.md`
2. Read `docs/handoffs/SOL56-INFLOW.md`
3. Obey ADRs — **never upload image bytes to the registry**

## Repo memory

- Mission: `MISSION.md`
- Spec: `docs/specs/current-objective.md`
- Contracts: `docs/contracts/`
- Cursor rules: `.cursor/rules/`

## License

MIT — see `LICENSE`.
