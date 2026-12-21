# PHASE 4 — DATA, DESIGN, ENGINEERING & PUBLICATION REVIEW

**Status:** In progress — initial repository/document triage only.  
**Date:** 2026-12-21  
**Branch:** `feature/combat-effects`  
**Scope rule:** This review records evidence and unresolved decisions. It does not silently rewrite canon or delete legacy material.

## Review matrix

| Area | Evidence inspected | Initial finding | Status / next action |
|---|---|---|---|
| Lore source precedence | `LORE_DATABASE.md` and its source inventory | Existing summary indexes a 28-file archive and records precedence; conflicts remain open | Reconcile against original source files and verify exact versions before any canon decision |
| Lore continuity | Season outlines, web novel summary, character/system summaries | Open conflicts: The Fracture cause, Core taxonomy, Season 1 outline vs novel coverage, The Sovereign naming/scale, Kaelen ending terminology, Void Cult status | Keep unresolved; create source-by-source evidence map |
| Game design | `GAME_DESIGN.md`, `README.md`, `VISUAL_AUDIO_PRODUCTION_PLAN.md` | Baseline says 3 active party, 15 roster, no character gacha, equipment gacha plus other acquisition; detailed formulas/economy/jobs remain undecided | Compare every implemented system against approved baseline; label prototype-only mechanics |
| Engineering | `public/src/`, `tests/`, `package.json`, workflow | Combat actions/events/feedback now separated; 63 smoke + 26 Chromium E2E pass on PR #1 | Review scene boundaries, error paths, input/state transitions, dependency reproducibility |
| Runtime/data | `ability-config.js`, party/enemy state, world config | Many runtime IDs and numeric values are test fixtures; no production save schema | Inventory IDs, ownership, placeholder/canon state, persistence needs |
| Asset pipeline | `ASSET_PIPELINE_SPEC.md`, `VISUAL_AUDIO_PRODUCTION_PLAN.md`, runtime tree | Production asset manifest/source/license evidence not yet present in runtime tree | Inventory all external fonts/audio/images and provenance before shipping |
| Repository/publication | GitHub repo metadata, recursive tree, workflow, commit listing | Repo is Public. Tree includes stale `AI_HANDOVER.md.`, root-level legacy `src/` and `style.css`, and active `public/` runtime | Determine intended legacy ownership; audit all history and file contents for secrets/PII |
| CI/supply chain | `.github/workflows/prototype-check.yml`, `package.json` | Workflow uses `npm install`; no `package-lock.json` was found at inspected HEAD; action references use major tags and permissions are not explicitly minimized | Add lockfile and explicit least-privilege workflow permissions after compatibility review; consider SHA pinning |
| Deployment | `wrangler.jsonc`, project docs | Wrangler publishes `public/`; latest production deployment not verified in this review | Inspect Cloudflare build/deployment separately; do not infer from GitHub CI |

## Confirmed current facts

- GitHub repository API returned `private=false` and `visibility=public`; old documents claiming Private are stale.
- Recursive tree inspection of the PR head was not truncated. It includes `public/` runtime, root-level legacy `src/` and `style.css`, `AI_HANDOVER.md`, and an additional obsolete `AI_HANDOVER.md.`.
- A sample of the first 200 commit records spans at least two pages of history. Full historical secret/PII scan has **not** been completed.
- Current workflow uses `actions/checkout@v4`, `actions/setup-node@v4`, and `actions/upload-artifact@v4`; workflow-level `permissions` is not specified.
- `package.json` declares Playwright 1.56.1 as a development dependency. No lockfile was found at the inspected branch head.
- PR #1 run #314 (commit `f9dc2965ed02e565eb5b66c808cf9db4054579a5`) passed **63/63 smoke tests** and **26/26 Chromium E2E tests**.

## Open risks / gates

- [ ] Scan current tracked file contents for secrets, credentials, private keys, tokens, PII, dumps, and accidental personal data.
- [ ] Scan the complete Git history (all pages/refs) for secrets and sensitive material; plan remediation without rewriting shared history without owner approval.
- [ ] Review repository visibility and contents with the owner; public visibility is already active.
- [ ] Decide whether `AI_HANDOVER.md.` is to be archived or removed; do not delete until its purpose/history is confirmed.
- [ ] Decide whether root-level `src/` and `style.css` are obsolete; do not delete until references/build usage are confirmed.
- [ ] Generate and commit a dependency lockfile; verify CI using `npm ci`.
- [ ] Add explicit least-privilege workflow permissions and review action pinning.
- [ ] Audit licenses/provenance for Phaser CDN, fonts, audio, images, plugins, and any future assets.
- [ ] Verify Cloudflare deployment state independently from CI.
- [ ] Complete lore and game-design traceability matrix and preserve unresolved conflicts for owner decisions.

## Approval boundary

No lore, character identity, timeline, world canon, game balance, monetization, public/private visibility, or legacy-file deletion decision is made by this review. Any such decision requires owner approval.
