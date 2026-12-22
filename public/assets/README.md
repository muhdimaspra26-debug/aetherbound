# Aetherbound Asset Packages

This directory is the canonical runtime asset root. Assets are grouped by domain, not by engine scene or individual feature implementation.

## Package layout

- `characters/`: player, party and enemy visual assets.
- `environments/`: terrain, structures and world props.
- `effects/`: combat and environmental visual effects.
- `ui/`: interface graphics, icons and typography.
- `audio/`: music, ambience and sound effects, each with its own package.

Every package contains a `README.md` describing its ownership and conventions plus a `manifest.json` cataloguing its assets. Subfolders are documented locally as their contents are introduced.

## Rules

1. Register an asset before referencing it from runtime code.
2. Use a stable, globally unique `asset_id`; runtime consumers should depend on IDs, not scattered hard-coded paths.
3. Keep source files outside the shipped runtime tree. Only optimized runtime files belong here.
4. Record creator/source, acquisition date, license, attribution, proof, SHA-256 hashes and approval state.
5. Only `approved` or `integrated` entries with complete provenance may be shipped. `proposed` and `review` entries are not production-ready.
6. Do not add fictional entries. A technically verified external candidate may be catalogued with `status: proposed`, an intended runtime export path, source-archive path/hash and explicit unknown provenance/license fields. Proposed entries are catalog-only: their runtime files may be absent and they are never loaded or shipped. Empty manifests remain intentional when no verified candidate exists.
7. Do not package assets into Android OBB files during development. OBB/app-bundle packaging is a later distribution concern; these manifests remain the source of truth.

See `ASSET_PACKAGE_SYSTEM.md` for the schema, lifecycle and validation contract.
