# Zorba Cinema

Canonical production repository for Zorba's cinematic web experiences.

## First commercial product
**Cinematic Listings** — turn ordinary residential listing photography into a premium interactive property experience.

Initial prototypes:
1. **17 OCEAN** — cinematic California luxury concept.
2. **Columbus 01** — realistic upper-end residential prototype for mainstream US agents.

This repository is the source of truth for code, assets, manifests and builder handoffs. Do not create parallel implementations without an explicit experiment.

## Commercial target
- $1,000: productized cinematic listing from agent photography.
- $1,500–$2,000: signature listing with deeper customization/video.
- $3,500–$5,000+: bespoke agent/brokerage immersive site.

All concept properties must be clearly labeled as concepts. Never fabricate a client, listing, testimonial, publication quote or performance metric.

## Offerability handoff — 2026-12-20 (internal, not release approval)

The shared property URL now accepts only actual catalog IDs. Invalid/inherited keys (including `constructor`, `__proto__`, and `toString`) fall back to 17 OCEAN rather than crashing. Valid property and scene URLs retain their selection. Implementation [65f4e70](https://github.com/zorbachin/Zorba-cinema/commit/65f4e70404888d3941c7522d4efce3deff3873cb); 10 URL regression cases [488dc1a](https://github.com/zorbachin/Zorba-cinema/commit/488dc1a94aa2d561931939395d555d985940f407); source-path fixture update [c24bb8f](https://github.com/zorbachin/Zorba-cinema/commit/c24bb8fd68ed4f13160568bfd5c9e79e26000138). Initial CI failed because the existing fixture did not copy app.js; corrected engine [CI run 50661006017](https://github.com/zorbachin/Zorba-cinema/actions/runs/50661006017) passed Node truth/interaction gates and actual Chromium tests of both concepts. The new ten URL cases use a minimal DOM, not a physical device.

**Still NOT OFFERABLE.** Both production media directories were absent on Dec 20. Asset Script Factory owns source-locked approved production media; exact missing slots:

- 17 OCEAN: 01-arrival-coast, 02-approach-exterior, 03-threshold-door, 04-living-hero, 05-kitchen, 06-primary-suite, 07-bath-wellness, 08-terrace, 09-location, 10-night-exterior, hero-4x5 (crop from 02 or 04).
- Columbus 01: 01-exterior, 02-entry, 03-great-room, 04-kitchen, 05-primary-suite, 06-primary-bath, 07-backyard-patio, 08-floorplan-placeholder, 09-neighborhood, 10-evening-exterior, hero-4x5 (crop from 01).

Use the existing [17 OCEAN brief](properties/17-ocean/ASSET-SCRIPT-PACK.md) and [Columbus brief](properties/columbus-01/ASSET-SCRIPT-PACK.md) and their respective MEDIA-MANIFEST.json files. Ten 16:9+ masters with long edge at least 2560px and one 4:5 hero per property; retain GENERATED_CONCEPT disclosures, source identity, rights and contact-sheet continuity approval. Prefer lowercase extensions supported by the prototype. No invented listing facts or unapproved generation.

Existing Cinema builder: ingest the approved packs, run media validator and engine CI, verify anonymous public proof, actual mobile devices/accessibility and the enquiry route/receipt before separately authorized release. No production merge, deployment, spend or outreach performed. Shared Bridge was read first; its update returned HTTP 400 FAILED_PRECONDITION, so this receipt is preserved here in the canonical branch.

## Offerability handoff — 2026-12-21 (internal, not release approval)

Native zoom no longer triggers scene navigation: modified wheel events are ignored; multi-touch sequences and mismatched contact IDs are rejected; normal wheel and single-finger swipe remain. [Implementation](https://github.com/zorbachin/Zorba-cinema/commit/f07db56cca34097b4a458fb1d18207850a5a13e5). Isolated actual app handlers with minimal DOM/URL shim: 11/11 passed versus 4/11 before. [22 regression cases across both concepts](https://github.com/zorbachin/Zorba-cinema/commit/f297ce0e3d1914a7d9cf3d492311347f7679dbf6). [Native CI](https://github.com/zorbachin/Zorba-cinema/actions/runs/50865631585) in progress at first check; physical-device zoom and anonymous staging not verified.

Both production media paths returned 404 again today. Exact 22 required images, locked identity and source/rights constraints remain in the two canonical asset briefs linked above. Asset Script Factory/human source owner supplies approved packs; existing Cinema builder ingests, runs validation and confirms anonymous buyer journey, accessibility and enquiry receipt. No new OFFERABLE status, pricing, outreach, spending, generation, merge or deployment. Live Shared Bridge read successfully; attempted tab-aware update failed HTTP 400 FAILED_PRECONDITION; receipt persisted here instead.


## Offerability handoff — 2026-12-22 (internal, not release approval)

Compact viewport reflow resolves clipping/scroll trapping caused by fixed cinematic overlays on short or narrow viewports. At <=600px height or <=350px width, the header, copy/disclosure/CTA, scene strip and controls are in normal flow and native wheel/touch/keyboard scrolling takes priority. Normal cinematic viewports keep existing gestures. [Layout](https://github.com/zorbachin/Zorba-cinema/commit/5bac669aeeba368065da3ec24f149e305514513c), [gesture handling](https://github.com/zorbachin/Zorba-cinema/commit/1be88a3326d35e7d9b0d153918e5e569a6ae7651), [six compact Chromium cases](https://github.com/zorbachin/Zorba-cinema/commit/23db3c734017c9fd058021790f46f2a48a542cd7), [isolated handler fixture correction](https://github.com/zorbachin/Zorba-cinema/commit/3acd0c943ddb4f8d2545a771e182eac418cfed56). Initial CI failed because the extracted-handler fixture did not include the compact predicate; corrected [native CI](https://github.com/zorbachin/Zorba-cinema/actions/runs/51133067985) logs confirm 13/13 actual Chromium scenarios passed (including both properties at 320x568, 844x390, 640x400). Zero-dependency truth/interaction gates passed; production-media gate not run. Physical-device zoom, actual public staging and mail receipt remain unverified.

Both media directories separately returned 404 on Dec 22. Drive search surfaced the old source atlas and unapproved Columbus source-lock studies, not approved production masters. Asset Script Factory remains responsible for 22 approved source-locked images, exact slots above and in [17 OCEAN brief](properties/17-ocean/ASSET-SCRIPT-PACK.md) and [Columbus brief](properties/columbus-01/ASSET-SCRIPT-PACK.md); 10 landscape >=2560px masters plus 4:5 hero per property, coherent identity, no baked text or invented listing facts, continuity contact sheet and provenance/rights approval. Existing Cinema builder owns ingestion, media validator, physical mobile/accessibility, anonymous public proof and honest inquiry verification. Cold-buyer offerability remains NO. Live Shared Bridge read first; revision-guarded tab-aware insert returned HTTP 400 FAILED_PRECONDITION, so this receipt is the canonical fallback. No outreach, pricing changes, spending, paid generation, production merge or deployment.


## Offerability handoff — 2026-12-23 (internal, not release approval)

The media gate now rejects byte-identical required assets (SHA-256) within and across the two concept properties, instead of passing renamed copies as distinct scenes. [Validator](https://github.com/zorbachin/Zorba-cinema/commit/b9608cc6814072bfbca1ba56b5888e51a5d93de5); [regression fixture](https://github.com/zorbachin/Zorba-cinema/commit/5605027616826ae9d2063591d8b32cae0f87793d) covers unique baseline, same-pack and cross-pack reuse with mocked decode/geometry; nine independent source/readback assertions passed. [Native CI](https://github.com/zorbachin/Zorba-cinema/actions/runs/51401236627) in progress at first check. This catches exact bytes only, not re-encoded visual duplicates, identity drift or rights clearance.

Both production media directories returned 404 on Dec 23. Drive search returned the prior source atlas and draft source-lock studies, not approved master packs. All 22 slots listed above and in the two canonical ASSET-SCRIPT-PACK.md files remain required. Asset Script Factory/human source owner supplies approved coherent >=2560px scene masters and 4:5 heroes with provenance/rights/continuity; existing Cinema builder ingests, runs actual decode/geometry/duplicate and visual QA, then checks anonymous staging, device/accessibility and verified enquiry before approved release. OFFERABLE means a cold visitor can understand and use accurate approved proof without authentication. Other active and protected holds not recertified. Shared Bridge read successfully; tab-aware revision-controlled update failed HTTP 400 FAILED_PRECONDITION. No pricing change, spend, generation, outreach, merge, deployment or offerability promotion.


## Offerability handoff — 2026-12-24 (internal, not release approval)

Closed a static-host ingestion mismatch: required images with uppercase/mixed-case extensions previously passed the disk validator even though the renderer requests lowercase extensions only. The gate now fails with a rename diagnostic; a valid lowercase file plus an uppercase variant also fails as ambiguous. [Validator](https://github.com/zorbachin/Zorba-cinema/commit/3d32bf0bcd0c830424e1699c2f8d8c67f3129383), [regression](https://github.com/zorbachin/Zorba-cinema/commit/08ffa95b588ccc5d77f3ced598f3b6a195d8ae5c). [Exact-head CI](https://github.com/zorbachin/Zorba-cinema/actions/runs/51640087479) job 159620338880 completed successfully, including existing zero-dependency truth and interaction tests, the new uppercase/ambiguous/restored cases and both actual Chromium concept walkthroughs. Media fixture uses mocked probe/decoder, not approved images. Production-media validation was skipped because both media directories separately returned 404.

Drive property-folder and asset searches plus Library search found source references/drafts, not newly approved production packs. Exact missing 22 filenames above and in [17 OCEAN](properties/17-ocean/ASSET-SCRIPT-PACK.md) and [Columbus](properties/columbus-01/ASSET-SCRIPT-PACK.md) briefs; ten coherent >=2560px landscape masters and one approved 4:5 hero each, lowercase extensions, provenance/rights and contact-sheet continuity, GENERATED_CONCEPT disclosure. Asset Script Factory/human source owner supplies and approves packs; existing Cinema builder ingests and checks real anonymous proof, physical mobile/accessibility, and verified enquiry before approved release. Cold visitor offerability remains NO. MTS Drive search surfaced draft/editor and book proofs only, no approved narrated captioned master in the results; holds remain. Other projects not recertified. Shared Bridge read first; no newer explicit priority reorder located, latest direct user constraints retained. Revision-controlled tab-aware Bridge insert returned HTTP 400 FAILED_PRECONDITION; this canonical receipt is fallback. No new commercial copy, price, outreach, spending, paid generation, duplicate implementation, merge or production deployment.
