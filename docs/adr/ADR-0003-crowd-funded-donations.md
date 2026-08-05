# ADR-0003: Crowd-funded donations without payment processor dependency

Date: 2026-08-05
Status: accepted
Decision owner: System Architect

## Context

Project is 100% crowd-funded and must avoid paid infra. Donations should work with external rails.

## Decision

- Donations page exposes **external links** only (GitHub Sponsors, Open Collective, crypto addresses).
- No Stripe/PayPal SDK in foundation.
- Addresses and URLs live in `web/js/donations.config.js` (public, non-secret).

## Alternatives considered

1. Embedded Stripe Checkout — rejected for foundation (account + fees + red-zone).
2. On-platform wallet custody — rejected (security/regulatory red-zone).

## Consequences

- Operators must fill config before going live.
- Changing donation rails is a yellow/red change depending on custody.

## Verification

- Donations page renders links from config without network payment calls.
