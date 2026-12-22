# Phase 4 — Asset Provenance and Production Readiness Audit

**Audit baseline:** `main` at `2633b0e3ded3ec5bca0e77f310760a13d2514e30` (before this candidate-catalog branch)  
**Scope:** the seven runtime asset package manifests under `public/assets/`, their package documentation, and the existing asset pipeline contract.  
**Status:** technical inventory only; no art, audio, canon, or license is approved by this audit.

## 1. Executive result

The repository has a well-defined modular asset package structure and a validator-backed manifest contract. A separate Phaser 3 candidate pack exists in the user's Library and has passed structural checks. This branch catalogs its 10 unique source images as `proposed` metadata records only; no binary asset is copied into the Public repository. Creator/license clearance and redistribution permission remain unresolved.

At the pre-catalog baseline, all seven package manifests were empty. This branch changes four visual packages to `active` catalog status with proposed-only records; the three audio packages remain scaffold and empty:

| Package | Manifest | Current state |
|---|---|---|
| Characters | `public/assets/characters/manifest.json` | Active catalog; 5 proposed, 0 approved/integrated |
| Environments | `public/assets/environments/manifest.json` | Active catalog; 3 proposed, 0 approved/integrated |
| Effects | `public/assets/effects/manifest.json` | Active catalog; 1 proposed, 0 approved/integrated |
| UI | `public/assets/ui/manifest.json` | Active catalog; 1 proposed, 0 approved/integrated |
| Audio — music | `public/assets/audio/music/manifest.json` | Scaffold; 0 entries |
| Audio — ambience | `public/assets/audio/ambience/manifest.json` | Scaffold; 0 entries |
| Audio — SFX | `public/assets/audio/sfx/manifest.json` | Scaffold; 0 entries |

**Candidate catalog total: 7 manifests, 10 proposed visual records, 0 approved assets, 0 integrated assets.** The registry exposes only integrated records, so no candidate is runtime-loadable. Three audio manifests remain empty.


## 2. External candidate asset pack discovered during follow-up

A separate user-library archive, `Aetherbound_Phaser3_Assets_v1.zip`, was inspected and is **not present in the public Git repository**. This branch records the unique source images as proposed catalog entries without importing binaries.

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
- Pixel-level duplicate analysis found 10 unique source images among the 21 PNGs: four standalone portrait files exactly match the four portrait-sheet frames; six standalone VFX files exactly match the six VFX-sheet frames; and `kaelen_dcr_hd.png` exactly matches frame 2 of the HD battle sheet. These 11 duplicate PNG variants are intentionally not catalogued as separate runtime assets.
- The 10 unique images are catalogued as 5 character, 3 environment, 1 effects, and 1 UI `proposed` entries. Their source PNG SHA-256 hashes, archive hash and internal source paths are recorded; creator, license, acquisition date and redistribution proof remain explicitly unknown.
- Lane foot anchors are documented, but a production collision-footprint specification and real-device validation are not supplied by the pack.
- The pack includes battle and top-down Kaelen sheets, Scrap Drone animations, Sektor 9 side-view/background art, a 32-tile top-down tileset, portraits, six VFX images, a DCR cutout/HD sheet, and a two-frame telegraph icon.
- The source README records logical canvas dimensions, frame sizes, lane foot anchors, animation naming, and a known top-down NE/NW first-frame facing caveat. That caveat must be preserved in any runtime adapter.

This changes the production-planning picture: a technically coherent visual candidate is now inventoried without being distributed. It should be evaluated before commissioning replacement art. The manifests contain proposed metadata only; no binary asset is in `public/assets`, and no candidate is approved or runtime-loadable.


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

1. Do not copy the archive or its PNGs into the Public repository yet; this branch contains metadata only.
2. Keep all 10 records at `proposed`; do not expose them through the production registry.
3. The manifest records exact source PNG SHA-256 values, archive SHA-256 and internal source paths, but not an invented creator or license.
4. Before publication, establish creator/ownership, license or explicit redistribution permission, attribution, acquisition evidence, source/master relationship, and canon/design status.
5. After clearance, optimize/copy only runtime exports into their proper packages, record imported hashes and collision footprints, validate the actual files, and wire semantic IDs through the Phaser-aware adapter.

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
1. Ten visual candidates are registered as `proposed` metadata only; there are still zero approved or integrated production assets. The candidate binaries remain outside Git and are not cleared for public redistribution.
2. No source/master-to-export chain can yet be verified from the runtime manifests.
3. Candidate source PNG hashes are recorded, but creator, license, attribution, acquisition evidence and redistribution proof remain unknown; no production asset has complete provenance.
4. The current audit does not establish that external source archives or future asset-generation outputs are cleared for public redistribution.

### P1 — Technical integration evidence
1. No asset can currently satisfy the `integrated` lifecycle gate.
2. Candidate sheets now record frame geometry, available animation timing and documented pivots; collision footprints remain absent and none of these records is approved/integrated.
3. No production audio entry has codec, sample rate, channel count, duration, loop points, or loudness/peak review metadata.
4. No real-device Android decoding/rendering evidence is established by manifest validation or Chromium CI alone.

### P2 — Release and maintenance
1. No measured production asset payload or decoded-memory budget is available yet.
2. No evidence exists for final scene-level loading, fallback behavior with real production files, or cache/version migration.
3. No asset bundle/OBB package is warranted while all candidate records remain proposed and no runtime binaries are present; packaging should follow real content and distribution requirements, not precede them.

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

1. Resolve creator/license/redistribution and design status for the existing Sektor 9 candidate pack before commissioning replacement art. If cleared, prove one background and one actor in an isolated registry-backed scene; do not expand to three lanes until combat architecture is explicitly adapted.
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
- This branch changes four visual manifests and package README/docs to catalogue 10 proposed records; it does not add binary assets or modify source manuscripts, canon, gameplay runtime, Git history, or legacy root files.
- Repository visibility remains Public under the already-resolved D-17 decision.

## 8. Phase 4 gate impact

This closes the initial candidate-inventory gap by recording 10 unique visual candidates with source hashes and technical metadata. Production creator/license clearance, redistribution permission, binary integration, collision-footprint QA, coordinate/lane adaptation, and all audio production remain open. It does **not** close the asset-production gate, production-readiness gate, semantic public-content review, owner-dependent decisions, or production endpoint verification. The Phase 4 percentage must therefore not be increased on the basis of this document alone.
