# LibreMart System Map

```text
┌─────────────────────────────────────────────────────────────┐
│  Buyer / Seller browser (PWA-capable static webapp)         │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Feed + Sort  │  │ List / Edit  │  │ Identity proofs   │  │
│  │ (Marketplace │  │ listing form │  │ (social stubs)    │  │
│  │  + eBay      │  │              │  │                   │  │
│  │  facets)     │  │              │  │                   │  │
│  └──────┬───────┘  └──────┬───────┘  └─────────┬─────────┘  │
│         │                 │                      │            │
│         │          ┌──────▼───────┐              │            │
│         │          │ Image Vault  │ IndexedDB    │            │
│         │          │ (bytes+hash) │              │            │
│         │          └──────┬───────┘              │            │
│         │                 │ hash refs only       │            │
│  ┌──────▼─────────────────▼──────────────────────▼─────────┐ │
│  │ Client registry adapter (fetch JSON)                    │ │
│  └──────────────────────────┬──────────────────────────────┘ │
└─────────────────────────────┼────────────────────────────────┘
                              │ listing descriptions ONLY
                              ▼
                 ┌────────────────────────┐
                 │ Thin Registry          │
                 │ (Netlify Fn / Python)  │
                 │ title, price, facets,  │
                 │ imageHashes[], proofs  │
                 │ NO image bytes         │
                 └────────────────────────┘

Donations: static page → external sponsor/crypto links (no payment processor required)
```

## Data flow — publish listing

1. Seller selects photos in browser.
2. Client hashes each file (SHA-256), stores bytes in IndexedDB.
3. Client POSTs listing JSON with `imageHashes` to registry.
4. Registry rejects payloads containing base64/data-URI media fields.

## Data flow — view listing

1. Client loads listing metadata from registry.
2. For each hash: if present in local vault, render blob URL; else show placeholder ("seller offline / media on device").
3. Future (ADR): optional peer fetch when seller online.

## Deploy topology (near $0)

| Piece | Host | Cost |
|---|---|---|
| `web/` static | Netlify / GitHub Pages | $0 |
| Optional registry | Netlify Function + Blobs (JSON only) or self-host Python | $0 free tier |
| Images | Seller device IndexedDB | $0 |
| Donations | External links | $0 |
