# Phase 4 — Asset Provenance and Production Readiness Audit

**Audit baseline:** `main` at `967df7251f043b6506a856a5efe227b9154853d8`  
**Scope:** the seven runtime asset package manifests under `public/assets/`, their package documentation, and the existing asset pipeline contract.  
**Status:** technical inventory only; no art, audio, canon, or license is approved by this audit.

## 1. Executive result

The repository has a well-defined modular asset package structure and a validator-backed manifest contract, but it does not yet contain registered production assets. A separate Phaser 3 candidate pack exists in the user's Library and has passed structural checks; it remains blocked from public integration pending provenance and redistribution clearance.

At the audit baseline, all seven package manifests report `status: scaffold` and an empty `assets` array:

| Package | Manifest | Current state |
|---|---|---|
| Characters | `public/assets/characters/manifest.json` | Scaffold; 0 entries |
| Environments | `public/assets/environments/manifest.json` | Scaffold; 0 entries |
| Effects | `public/assets/effects/manifest.json` | Scaffold; 0 entries |
| UI | `public/assets/ui/manifest.json` | Scaffold; 0 entries |
| Audio — music | `public/assets/audio/music/manifest.json` | Scaffold; 0 entries |
| Audio — ambience | `public/assets/audio/ambience/manifest.json` | Scaffold; 0 entries |
| Audio — SFX | `public/assets/audio/sfx/manifest.json` | Scaffold; 0 entries |

**Inventory total: 7 manifests, 0 registered assets, 0 assets eligible for manifest-driven runtime loading.** This is consistent with the package documentation: empty manifests are intentional and must not be populated with fictional entries.


## 2. External candidate asset pack discovered during follow-up

A separate user-library archive, `Aetherbound_Phaser3_Assets_v1.zip`, was inspected after the initial repository-only inventory. It is **not present in the public Git repository** and is not yet registered in the runtime manifests.

Technical inventory:

- 25 archive entries: 21 PNG assets and 4 supporting text/code files.
- Archive SHA-256: `b08e89b9c29b7eb6f6dc08584fcd18e15ff9359941e600a2c204d1031c199306`.
- ZIP integrity test passed; all 21 PNGs decoded successfully.
- The atlas references resolve to existing files.
- All seven declared sprite-sheet grids divide evenly into their declared frame dimensions; every animation frame index is in range.
- The Phaser helper module passes Node's ECMAScript module syntax check.
- All 13 Phaser loader references resolve to real files and their declared sprite-sheet frame dimensions divide the corresponding image dimensions exactly; every animation frame referenced by the helper is within bounds.
- The 32-tile top-down atlas maps indices 0–31 to 32 unique tile names.
- The archive contains no audio files; it is a visual-only candidate and cannot close music, ambience, or SFX production.
- Lane foot anchors are documented, but a production collision-footprint specification and real-device validation are not supplied by the pack.
- The pack includes battle and top-down Kaelen sheets, Scrap Drone animations, Sektor 9 side-view/background art, a 32-tile top-down tileset, portraits, six VFX images, a DCR cutout/HD sheet, and a two-frame telegraph icon.
- The source README records logical canvas dimensions, frame sizes, lane foot anchors, animation naming, and a known top-down NE/NW first-frame facing caveat. That caveat must be preserved in any runtime adapter.

This changes the production-planning picture: a technically coherent visual candidate already exists and should be evaluated before commissioning a replacement art batch. It does **not** change the repository inventory result: seven public manifests still contain zero registered assets.


### Runtime compatibility gaps discovered

The candidate is structurally valid, but it is **not a drop-in replacement** for the current prototype:

1. **Logical resolution:** the pack declares 640×360; the current game world is 960×540. The exact 1.5× ratio also maps its 32×32 tiles to the current 48-unit grid, but a fractional pixel scale needs an explicit pixel-art rendering/export strategy and visual QA.
2. **Battle layout:** the pack's three lane foot anchors (248, 290, 332) map to (372, 435, 498) in current world coordinates. The current combat model instead uses a continuous vertical band with `BATTLE_BOUNDS` y=350–430 and `groundY=390`. Two lower pack lanes fall outside that model. Integrating the pack therefore requires a deliberate lane/coordinate adaptation and matching combat/hitbox tests; merely drawing the background would misrepresent the combat layout.
3. **Asset runtime boundary:** the current registry/adapters expose semantic IDs and load individual `Image`/audio resources. The candidate's helper calls Phaser `scene.load.spritesheet` directly with hard-coded paths. A production integration needs a Phaser-aware adapter that consumes approved registry records and animation metadata rather than bypassing the semantic registry.
4. **Actor geometry:** candidate pivots are documented (Kaelen battle 56×88, top-down 48×88, drone 48×84), but collision footprints are not. Existing combat hitboxes/hurtboxes must remain gameplay-owned and be visually verified against the new art; they must not be inferred from sprite bounds.
5. **Domain coverage:** the pack is visual-only. It does not supply music, ambience, or SFX.

The safest integration path after provenance/design clearance is a small isolated scene proof: load the Sektor 9 background and one actor through the registry-aware Phaser adapter, verify pixel scaling and foot sorting, then add one battle lane and one attack effect with unchanged combat rules. Expand to all three lanes only after the combat model and tests intentionally support them. Do not replace the current runtime wholesale with the archive's preview/helper.

### Provenance and publication block

The candidate archive's included documentation does not identify a creator, license, acquisition date, attribution requirement, source-master reference, or permission for public redistribution. The four text/code files contain no license grant. Therefore:

1. Do not copy the archive or its PNGs into the Public repository yet.
2. Do not mark the assets `approved` or `integrated`, and do not expose them through the production registry.
3. Keep the archive as a candidate source, with its exact SHA-256 and technical QA result recorded.
4. Before publication, establish creator/ownership, license or explicit redistribution permission, attribution, source/master relationship, and canon/design status.
5. After clearance, optimize/copy only runtime exports into their proper packages, add provenance/hash manifest records, and wire semantic IDs through adapters.

The separate `Aetherbound_Project_Data_Lengkap.zip` and its `(1)` duplicate are byte-identical (28 entries; SHA-256 `91fd496492d41c1358c3dc4e14a9efb432a33a0ed1c1a5d20ec69bfc5e64f701`). Both contain two DOCX files whose core metadata includes the generic creator `python-docx` and description `generated by python-docx`; this is not evidence of the actual author and should be normalized or explicitly accepted before those DOCX files are distributed. These archives also remain outside the public repository.

## 3. What is already in place

- A canonical runtime root at `public/assets/`, separated into characters, environments, effects, UI, and three audio packages.
- Local `README.md` and `manifest.json` files for each package.
- A schema-v1 contract with stable IDs, package versions, category, runtime root, lifecycle state, and asset records.
- A lifecycle of `proposed → review → approved → integrated`, with rejected/retired terminal states.
- A validation command, `npm run validate:assets`, and CI validation of package manifests.
- Runtime registry/adapters that intentionally expose only `integrated` entries to runtime consumers.
- Explicit rules that provenance, license, attribution, proof, hashes, and approval state must be recorded; source masters stay outside the shipped runtime tree.

These are pipeline foundations, not evidence that final assets exist or that the game has a finished visual/audio identity.

## 4. Production gaps

### P0 — Asset creation and provenance
1. No production visual or audio asset is registered in any of the seven manifests. A technically compatible visual candidate pack exists outside Git, but it is not cleared for public redistribution.
2. No source/master-to-export chain can yet be verified from the runtime manifests.
3. No creator/source, license, attribution, acquisition evidence, or SHA-256 provenance record exists for a registered production asset because there are no entries.
4. The current audit does not establish that external source archives or future asset-generation outputs are cleared for public redistribution.

### P1 — Technical integration evidence
1. No asset can currently satisfy the `integrated` lifecycle gate.
2. No production sprite sheet has recorded frame geometry, animation timing, pivot/foot anchor, or collision footprint in the package manifests.
3. No production audio entry has codec, sample rate, channel count, duration, loop points, or loudness/peak review metadata.
4. No real-device Android decoding/rendering evidence is established by manifest validation or Chromium CI alone.

### P2 — Release and maintenance
1. No measured production asset payload or decoded-memory budget is available yet.
2. No evidence exists for final scene-level loading, fallback behavior with real production files, or cache/version migration.
3. No asset bundle/OBB package is warranted while the production inventory is empty; packaging should follow real content and distribution requirements, not precede them.

## 5. Required evidence for the first asset batch

Every proposed asset should have a review record containing:

- Stable asset ID and immutable source reference.
- Creator and origin (original project work, licensed source, or other explicitly identified source).
- License type/version, attribution obligations, acquisition date, and proof/receipt reference where applicable.
- Source/master and optimized export relationship.
- SHA-256 for the shipped export; source hash where practical.
- Pixel dimensions, frame dimensions/count/layout, frame rate or per-frame timing, pivot/foot anchor, and collision footprint for animated sprites.
- Codec, sample rate, channels, duration, loop points, and loudness/peak review for audio.
- Canon/design classification: approved canon, approved generic non-canon placeholder, or blocked pending decision.
- Visual/audio QA result at intended scale and target browser/device matrix.
- Exact runtime consumer and fallback behavior.

A manifest entry must not be marked `approved` or `integrated` merely because a file exists. License/provenance and the appropriate design approval must be complete first.

## 6. Recommended execution order

1. **First visual batch:** a small, cohesive non-canon environment kit and one generic test actor, following the existing Visual Production Brief. Do not present it as Kaelen or a named story location.
2. **First UI batch:** interaction prompt, objective marker, and panel treatment, reviewed at narrow mobile viewport sizes.
3. **First audio batch:** one UI confirmation/cancel pair and a short generic interaction cue; retain silence fallback and independent volume controls.
4. Register each real export and provenance record before wiring its semantic ID into runtime code.
5. Run manifest validation, asset-path/hash checks, browser E2E, visual/audio review, and a separately recorded physical Android check.
6. Only then consider asset compression, atlas/streaming strategy, and Android distribution packaging.

This order intentionally avoids producing a large art catalog before a small vertical slice proves scale, readability, and integration.

## 7. Scope boundaries and non-findings

- This audit does not approve new lore, faction markings, character designs, named locations, or game mechanics.
- Existing prototype visuals and Web Audio fallbacks are not reclassified as final production art/audio.
- The audit does not establish legal clearance for source archives or third-party material.
- The audit does not claim production runtime, physical Android, or deployment validation.
- No source manuscript, canon, runtime code, asset file, manifest, Git history, or legacy root file was modified by this audit.
- Repository visibility remains Public under the already-resolved D-17 decision.

## 8. Phase 4 gate impact

This closes the repository inventory and adds a technically validated external visual candidate to the asset pipeline. Production asset provenance, redistribution clearance, integration, and audio production remain open. It does **not** close the asset-production gate, production-readiness gate, semantic public-content review, owner-dependent decisions, or production endpoint verification. The Phase 4 percentage must therefore not be increased on the basis of this document alone.
