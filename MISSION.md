# Mission

## User objective

Build **LibreMart**: an ultra-light, open-source, crowd-funded peer marketplace. Facebook Marketplace-style UX with eBay-grade sorting/filtering. Social identity verification (Facebook, TikTok, Instagram, etc.) proves a person exists. The central server is a **description registry only** — listing images and media stay on sellers' devices. Minimize cost; prefer free hosting and self-sufficiency. Deployable as a web app from any browser-capable device.

## Current objective

Foundation ready for GPT SOL 5.6 frameworking inflow: Mission Control Packet, ADRs, contracts, Cursor rules, minimal webapp shell, thin registry stub, GitHub repo linkage.

## Success criteria

- [ ] Zero-cost deploy path (static site + optional free-tier registry)
- [ ] Listing schema stores text metadata + content-addressed image refs only (no image bytes on server)
- [ ] Seller-side image blobs live in device storage (IndexedDB)
- [ ] Browse UI approximates Marketplace feed; sort/filter approximates eBay depth
- [ ] Donations surface (crowd-funding) without paid infra dependency
- [ ] Social-verify stubs for Facebook / Instagram / TikTok
- [ ] Repo memory (MISSION, ADRs, AGENTS, rules) sufficient for agent handoff
- [ ] Public GitHub repo wired as source of truth

## Non-goals

- Building a full moderated corporate marketplace with content police as a product pillar
- Storing images, videos, or chat media on the central registry
- Paid SaaS dependencies for core listing flow
- Native iOS/Android apps (web/PWA only for v1)
- Escrow, payments processing, or shipping logistics in foundation slice
- Claiming immunity from local law — participants remain responsible for legality of exchanges

## Constraints

- Stack: Python for Rapid R&D (registry/tools); static HTML/CSS/JS webapp (no heavy frontend framework unless ADR)
- Deployment: Netlify / GitHub Pages / any static host; registry optional and thin
- Security/privacy: no secrets in repo; image bytes never uploaded to registry
- Budget: as close to $0 as possible; crowd-funded via donations
- Timeline: foundation first; SOL 5.6 implements features against contracts

## Source of truth

- Spec: `docs/specs/current-objective.md`
- Architecture map: `docs/architecture/system-map.md`
- Decision log: `docs/ai/ai-decision-log.md`
- Contracts: `docs/contracts/`
- Incoming agent brief: `docs/handoffs/SOL56-INFLOW.md`

## Red-zone areas

Changes to auth, payments, donations rails, permissions, production infrastructure, customer/seller PII, secrets, and migrations require explicit human approval.
