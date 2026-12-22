# Aetherbound Modular Asset Package System

Status: schema and folder scaffold. No production asset is registered by this scaffold.

## Goals

Provide a stable, inspectable asset catalog with local documentation per package. Keep asset production independent from gameplay implementation and make provenance review and future bundle packaging predictable.

## Package layout

```
public/assets/
  README.md
  characters/{README.md,manifest.json}
  environments/{README.md,manifest.json}
  effects/{README.md,manifest.json}
  ui/{README.md,manifest.json}
  audio/
    README.md
    music/{README.md,manifest.json}
    ambience/{README.md,manifest.json}
    sfx/{README.md,manifest.json}
```

## Manifest contract (v1)

Every `manifest.json` contains:
- `schema_version`: integer, currently 1.
- `package_id`: globally unique package identifier.
- `package_version`: semantic version.
- `category`: package category.
- `description`: human-readable scope.
- `runtime_root`: path rooted at repository root.
- `status`: `scaffold` until assets are registered.
- `assets`: array of asset records. It may contain verified `proposed` candidates before approval; it remains empty when no verified candidate is known.

Asset records use stable `asset_id`, relative `path`, `kind`, lifecycle `status`, provenance, license, hashes and category-specific metadata. The validator enforces required identity/path/status fields, globally unique IDs and paths, safe paths inside the package root, and complete licensing/provenance for approved or integrated assets. Proposed records may point to an intended runtime export path that is not present yet; they must identify their external source archive/path and keep unknown creator/license status explicit. Integrated assets must exist on disk. Unknown or missing production data is never fabricated.

## Asset lifecycle

`proposed -> review -> approved -> integrated`; `rejected` and `retired` are terminal catalog states. Approval does not itself mean the file is shipped. Only integrated assets are runtime-loadable. The validator does not claim visual quality, legal clearance, owner approval, or runtime usage merely from a manifest entry.

## Runtime boundary

Gameplay modules consume semantic IDs through dedicated visual/audio adapters. They must not embed category asset paths throughout combat or exploration rules. Missing asset references must fail safely and preserve gameplay. Proposed records are catalog-only; only integrated records are runtime-loadable.

## Runtime registry

The browser-safe registry is exposed as `window.AetherboundAssetRegistry`. Create an instance with `createAssetRegistry()` and call `load()` to fetch the seven package manifests. `get(assetId)` and `resolve(assetId)` expose only entries with lifecycle status `integrated`; proposed, review and approved records remain catalog-only. `list()` is intended for diagnostics and tooling. The registry does not preload or decode binary assets. The optional Phaser spritesheet adapter accepts integrated `spritesheet` records and manifest animation metadata; it is loaded by the browser shell but is not yet wired into exploration or combat. Gameplay integration still waits for approved production assets and scene-specific QA.

## Distribution

This directory is the source of truth during development. Android OBB/app-bundle asset packaging, compression and split delivery are distribution steps that can be added later without changing package IDs or source manifests.

## Validation

Run `npm run validate:assets`. CI runs the same read-only validator. It checks package manifests and registered paths; it does not certify image/audio quality, license validity, canon approval or physical-device playback.
