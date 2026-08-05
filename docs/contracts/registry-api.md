# Registry API (v0)

Base URL (local): `http://127.0.0.1:8787`

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Liveness |
| GET | `/listings` | List all listing descriptions |
| GET | `/listings/{id}` | Get one listing |
| POST | `/listings` | Create/upsert listing (JSON body = listing) |
| DELETE | `/listings/{id}` | Remove listing metadata |

## Hard rules

1. Request bodies must match `listing.schema.json`.
2. Reject if body contains keys: `images`, `imageData`, `photos`, `media`, `base64`, or any value matching `^data:image/`.
3. Persist JSON only (file-backed for local R&D; Blobs/KV later).
4. No multipart/form-data endpoints in v0.

## CORS

Allow `*` in local/dev for static file origins.
