# ADR-0005: Marketplace UX + eBay-depth sort/filter

Date: 2026-08-05
Status: accepted
Decision owner: System Architect

## Context

Product goal: near Facebook Marketplace look/flow with eBay-notorious sorting and filtering depth.

## Decision

- Feed layout follows Marketplace patterns: grid of cards, location-aware browse, simple sell flow.
- Sort/filter engine implements facets defined in `docs/contracts/sort-filter.schema.json`:
  - sort: price asc/desc, newest, ending soon (if expiry), distance, condition
  - filters: category, price range, condition, location radius, free local pickup, seller verified, keyword
- Facets operate on registry metadata client-side for v1 (small datasets); server-side query later if needed.

## Alternatives considered

1. Marketplace-only simple sort — rejected (user asked for eBay depth).
2. Full Elasticsearch — rejected (cost/complexity).

## Consequences

- Client-side filter works for free-tier scale; may need registry query API later.

## Verification

- Contract + unit tests for sort comparators and filter predicates.
