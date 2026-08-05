# ADR-0004: Social existence verification (provider stubs)

Date: 2026-08-05
Status: accepted
Decision owner: System Architect

## Context

Users want Facebook, TikTok, Instagram, and similar networks to verify a person exists — not to import platform moderation.

## Decision

- Define a `SocialProof` interface: `{provider, handle, proofType, proofRef, verifiedAt?}`.
- Foundation ships **stubs** and UI affordances only.
- Real OAuth / challenge-response proofs require human approval (red-zone: credentials).
- Registry may store public proof metadata; never store OAuth tokens in the registry.

## Alternatives considered

1. Full OAuth for all providers in v1 — deferred (secrets, ToS, review).
2. Phone/email only — insufficient for stated social-existence goal.

## Consequences

- Early listings may be unverified.
- Spoofing risk until real proofs land.

## Verification

- Identity module exports stub providers; listing schema accepts optional `socialProofs[]`.
