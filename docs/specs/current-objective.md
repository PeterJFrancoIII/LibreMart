# Mission Control Packet — LibreMart

```yaml
mission_control_packet:
  project_name: "LibreMart"
  user_objective: >
    Open-source, crowd-funded peer marketplace: Facebook Marketplace UX,
    eBay-depth sorting, social existence verification, device-held images,
    thin central description registry, near-zero operating cost.
  current_objective: >
    Install Zero-Drift foundation, contracts, ultra-light web shell, and
    GitHub linkage so GPT SOL 5.6 can implement without re-deriving architecture.
  success_criteria:
    - Static webapp runs with zero build step (open index.html or static host)
    - Registry API accepts/returns listing descriptions without image bytes
    - Local image vault (IndexedDB) keyed by content hash
    - Sort/filter contract documented for eBay-style facets
    - Donation endpoints/links documented and stubbed in UI
    - Social verify provider interface stubbed
    - Public GitHub repo contains foundation as sole source of truth
  non_goals:
    - Central media CDN or blob storage for listing photos
    - Heavy SPA frameworks in foundation
    - Payment rails beyond donation links
    - Platform-level content enforcement product (local laws still apply)
    - Native mobile apps
  target_users:
    - Peer buyers and sellers seeking uncensorable listing exchange
    - Contributors funding via donations
    - Agents (Cursor / SOL 5.6) implementing against contracts
  constraints:
    time: "Foundation now; feature slices follow SOL 5.6 inflow"
    budget: "Near $0 — free static hosting + optional free-tier function"
    stack: "Static web (HTML/CSS/JS) + optional Python registry for R&D"
    compliance: "Participants responsible for lawful use; no secrets in git"
    deployment: "Any static host; Netlify preferred for free CDN + optional functions"
  assumptions:
    confirmed:
      - Repo starts empty; greenfield allowed
      - User wants GitHub as project home
      - Images must not live on the central server
    unconfirmed:
      - Exact donation rails (crypto vs GitHub Sponsors vs Open Collective)
      - Whether P2P image fetch (WebRTC) ships in v1 or stay-local + share-pack
      - OAuth app credentials for social providers (stubs only until approved)
  architecture_hypothesis:
    style: "modular monolith (static client) + thin optional registry"
    main_components:
      - name: web
        responsibility: "Marketplace UI, local image vault, sort/filter, donations page"
      - name: registry
        responsibility: "Store listing descriptions + content hashes only"
      - name: identity
        responsibility: "Social existence proofs (provider stubs → real OAuth later)"
      - name: donations
        responsibility: "Crowd-funding links and optional on-chain addresses"
  data_classification:
    public:
      - listing title, price, category, condition, location text, description
      - content hashes of images (not bytes)
      - public donation addresses / sponsor URLs
    internal:
      - registry operator logs
      - deploy config
    confidential:
      - OAuth client secrets (env only, never committed)
      - seller contact channels if private
    regulated:
      - none assumed in foundation; re-evaluate if KYC added
  integrations:
    required: []
    optional:
      - GitHub Sponsors / Open Collective / crypto wallets (donations)
      - Facebook / Instagram / TikTok (existence verification)
      - Netlify (static + optional Functions)
      - IPFS / WebTorrent (optional future image relay — ADR required)
  risks:
    product:
      - Device-only images mean offline sellers show broken thumbnails unless share-pack or P2P relay exists
      - "Unrestricted listings" vs app-store / host ToS conflicts
    technical:
      - Browser storage quotas limit photo volume
      - Registry spam without rate limits / identity
    security:
      - Spoofed social proofs if verification is honor-system
      - XSS via listing description HTML (must treat as text)
    delivery:
      - Overbuilding framework before SOL 5.6 inflow
  verification_plan:
    static_checks:
      - "python3 -m py_compile registry/*.py"
      - "node --check web/js/*.js 2>/dev/null || true"
    unit_tests:
      - "python3 -m unittest discover -s tests -p 'test_*.py'"
    integration_tests: []
    e2e_tests: []
    manual_acceptance:
      - Open web/index.html — browse, create listing with local photos, confirm registry JSON has hashes only
      - Confirm donations page renders without network payment SDK
  first_three_slices:
    - objective: "Foundation docs + contracts + empty shell (this packet)"
      allowed_files:
        - "MISSION.md"
        - "AGENTS.md"
        - "CLAUDE.md"
        - "README.md"
        - "docs/**"
        - ".cursor/rules/**"
        - ".claude/**"
        - "web/**"
        - "registry/**"
        - "tests/**"
        - "scripts/**"
        - ".github/**"
        - "netlify.toml"
        - ".gitignore"
        - "LICENSE"
      forbidden_files:
        - ".env"
        - "**/secrets*"
      done_when:
        - "MISSION.md and current-objective.md exist"
        - "ADRs accepted for registry + image vault"
        - "web shell opens locally"
        - "GitHub remote connected"
    - objective: "SOL 5.6 — Marketplace feed + eBay sort facets (UI)"
      allowed_files:
        - "web/**"
        - "docs/contracts/listing.schema.json"
        - "docs/contracts/sort-filter.schema.json"
        - "tests/**"
      forbidden_files:
        - "registry/**"
        - ".env"
      done_when:
        - "Feed renders from registry JSON"
        - "Sort by price/date/distance/condition works"
        - "Filters match sort-filter contract"
    - objective: "SOL 5.6 — Device image vault + hash-only publish"
      allowed_files:
        - "web/js/**"
        - "registry/**"
        - "docs/contracts/**"
        - "tests/**"
      forbidden_files:
        - "web/js/identity/**"
      done_when:
        - "Publish rejects any image byte upload to registry"
        - "Thumbnails resolve from IndexedDB by hash when local"
```
