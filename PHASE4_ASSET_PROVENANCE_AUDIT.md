# Phase 4 — Asset Provenance and Production Readiness Audit

**Audit baseline:** `main` at `967df7251f043b6506a856a5efe227b9154853d8`  
**Scope:** the seven runtime asset package manifests under `public/assets/`, their package documentation, and the existing asset pipeline contract.  
**Status:** technical inventory only; no art, audio, canon, or license is approved by this audit.

## 1. Executive result

The repository has a well-defined modular asset package structure and a validator-backed manifest contract, but it does not yet contain registered production assets.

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

## 2. What is already in place

- A canonical runtime root at `public/assets/`, separated into characters, environments, effects, UI, and three audio packages.
- Local `README.md` and `manifest.json` files for each package.
- A schema-v1 contract with stable IDs, package versions, category, runtime root, lifecycle state, and asset records.
- A lifecycle of `proposed → review → approved → integrated`, with rejected/retired terminal states.
- A validation command, `npm run validate:assets`, and CI validation of package manifests.
- Runtime registry/adapters that intentionally expose only `integrated` entries to runtime consumers.
- Explicit rules that provenance, license, attribution, proof, hashes, and approval state must be recorded; source masters stay outside the shipped runtime tree.

These are pipeline foundations, not evidence that final assets exist or that the game has a finished visual/audio identity.

## 3. Production gaps

### P0 — Asset creation and provenance
1. No production visual or audio asset is registered in any of the seven manifests.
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

## 4. Required evidence for the first asset batch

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

## 5. Recommended execution order

1. **First visual batch:** a small, cohesive non-canon environment kit and one generic test actor, following the existing Visual Production Brief. Do not present it as Kaelen or a named story location.
2. **First UI batch:** interaction prompt, objective marker, and panel treatment, reviewed at narrow mobile viewport sizes.
3. **First audio batch:** one UI confirmation/cancel pair and a short generic interaction cue; retain silence fallback and independent volume controls.
4. Register each real export and provenance record before wiring its semantic ID into runtime code.
5. Run manifest validation, asset-path/hash checks, browser E2E, visual/audio review, and a separately recorded physical Android check.
6. Only then consider asset compression, atlas/streaming strategy, and Android distribution packaging.

This order intentionally avoids producing a large art catalog before a small vertical slice proves scale, readability, and integration.

## 6. Scope boundaries and non-findings

- This audit does not approve new lore, faction markings, character designs, named locations, or game mechanics.
- Existing prototype visuals and Web Audio fallbacks are not reclassified as final production art/audio.
- The audit does not establish legal clearance for source archives or third-party material.
- The audit does not claim production runtime, physical Android, or deployment validation.
- No source manuscript, canon, runtime code, asset file, manifest, Git history, or legacy root file was modified by this audit.
- Repository visibility remains Public under the already-resolved D-17 decision.

## 7. Phase 4 gate impact

This closes an inventory question: the asset package system is scaffolded, but production asset provenance is still entirely open. It does **not** close the asset-production gate, production-readiness gate, semantic public-content review, owner-dependent decisions, or production endpoint verification. The Phase 4 percentage must therefore not be increased on the basis of this document alone.
