# ADR-0001: Thin description registry, device-held media

Date: 2026-08-05
Status: accepted
Decision owner: human (Peter J. Franco III) / System Architect

## Context

LibreMart must minimize cost and avoid dependence on a central media store. Sellers must retain control of listing photos. A registry is still needed so buyers can discover listings.

## Decision

- The **registry** stores listing **descriptions** and **content-addressed image hashes** only.
- **Image/video bytes** are stored on the seller's device (browser IndexedDB in v1).
- Any API field that looks like media bytes (`data:`, base64 blobs, multipart files) is rejected.
- Thumbnails render from local vault when available; otherwise placeholder.

## Alternatives considered

1. **Central CDN/S3 for images** — rejected (cost + control loss).
2. **IPFS-only** — deferred (complexity; optional later ADR).
3. **Fully serverless static JSON in git** — possible for demos; too weak for multi-user publish.

## Consequences

- Offline/unavailable sellers may show listings without photos until a peer relay ships.
- Browser storage quotas limit photo counts — document guidance (compress before store).
- Agents must never "fix" broken images by uploading bytes to the registry.

## Verification

- Contract tests assert registry schemas exclude media byte fields.
- Manual: publish with photos → registry JSON has hashes only; IndexedDB has blobs.
