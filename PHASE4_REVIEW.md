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
| Repository/publication | GitHub repo metadata, recursive tree, workflow, commit listing | Repo is Public. Root-level legacy `src/`, `style.css`, and `index.html` coexist with active `public/` runtime. Stale `AI_HANDOVER.md.` contents have been retired into an archive notice | Keep legacy prototype untouched until references/build usage are confirmed; scan current contents and full Git history for secrets/PII |
| CI/supply chain | workflow, `package.json` | Workflow now declares `contents: read`, pins checkout/setup-node/upload-artifact to reviewed v4 commit SHAs, and has a 25-minute job timeout. Dependency install remains `npm install`; no lockfile exists | Add lockfile and switch to `npm ci` only after generating/verifying it in a network-enabled build environment |
| Deployment | `wrangler.jsonc`, project docs | Wrangler publishes `public/`; latest production deployment not verified | Inspect Cloudflare build/deployment separately; do not infer from GitHub CI |

## Confirmed current facts

- GitHub repository API returned `private=false` and `visibility=public`; old documents claiming Private are stale.
- Recursive tree inspection of the PR head was not truncated. It includes `public/` runtime, root-level legacy `src/` and `style.css`, `AI_HANDOVER.md`, and an archive notice at `AI_HANDOVER.md.`.
- A sample of the first 200 commit records spans at least two pages of history. Full historical secret/PII scan has **not** been completed.
- Workflow hardening commit pins checkout `11d5960a326750d5838078e36cf38b85af677262`, setup-node `49933ea5288caeca8642d1e84afbd3f7d6820020`, upload-artifact `ea165f8d65b6e75b540449e92b4886f43607fa02`; declares `permissions: contents: read`; and sets a 25-minute job timeout. CI must verify this revision.
- `package.json` declares Playwright 1.56.1 as a development dependency. No lockfile was found at inspected HEAD.
- PR #1 run #315 (commit `34019b9f259b1c7b3663107a48f2a5dcfa9eb3a6`) passed **63/63 smoke tests** and **26/26 Chromium E2E tests**.
- Attempted lockfile generation in the available shell, but package registry access timed out. No incomplete or fabricated lockfile was committed.

## Open risks / gates

- [ ] Scan current tracked file contents for secrets, credentials, private keys, tokens, PII, dumps, and accidental personal data.
- [ ] Scan the complete Git history (all pages/refs) for secrets and sensitive material; plan remediation without rewriting shared history without owner approval.
- [ ] Review repository visibility and contents with the owner; public visibility is already active.
- [x] Retire stale `AI_HANDOVER.md.` contents and replace them with an archive notice; retain the path temporarily to avoid breaking old links.
- [ ] Decide whether root-level `src/`, `style.css`, and `index.html` are obsolete; do not delete until references/build usage are confirmed.
- [ ] Generate and commit a dependency lockfile; verify CI using `npm ci`.
- [x] Add explicit least-privilege workflow permissions and pin reviewed third-party actions to exact SHAs; pending CI verification of this update.
- [ ] Audit licenses/provenance for Phaser CDN, fonts, audio, images, plugins, and any future assets.
- [ ] Verify Cloudflare deployment state independently from CI.
- [ ] Complete lore and game-design traceability matrix and preserve unresolved conflicts for owner decisions.

## CI hardening update — 2026-12-21

- Run #315 / ID `50751670967` on documentation commit `34019b9f259b1c7b3663107a48f2a5dcfa9eb3a6`: **63/63 smoke** and **26/26 Chromium E2E** passed (0 failures).
- Workflow hardening is staged in this commit: read-only `contents` permission, exact action SHAs, and a 25-minute job timeout. Its own CI result is pending.
- Replaced obsolete `AI_HANDOVER.md.` contents with a short archive notice that points to maintained docs; did not delete the path.
- Lockfile generation timed out because package registry access was unavailable in this shell. Keep `npm install` until a real lockfile can be generated and verified; then migrate to `npm ci`.

## Approval boundary

No lore, character identity, timeline, world canon, game balance, monetization, public/private visibility, or legacy-file deletion decision is made by this review. Any such decision requires owner approval.


## CI hardening verification — 2026-12-21

- Run #316 / ID `50752400761`, commit `4927d8203149a561e73f5bfb83c86676d8a654b3`: **63/63 smoke tests** and **26/26 Chromium E2E tests** passed; 0 test failures.
- The E2E suite exercised exploration movement/collision/dialogue, responsive and touch controls, audio-manager state and failure handling, battle launch/return, guard, dodge, visible attack/guard poses, target switching, enemy telegraphs/aggro, multi-member party behavior, and Arc Pulse.
- Workflow hardening (read-only `contents`, pinned action SHAs, 25-minute timeout) is now CI-verified.
- Non-blocking CI observations: Playwright's configured `test-results/` directory contained no files after the successful run, so no diagnostic artifact was uploaded; Node emitted a `punycode` deprecation notice; GitHub runner warned the pinned actions target Node.js 20 and are being forced to Node.js 24. Review reporter configuration and update action runtime versions in a later maintenance pass.
- These results establish Chromium CI behavior only; they do not establish physical Android behavior, speaker output, or Cloudflare deployment.


## Repository content and asset surface scan — 2026-12-21

- Inspected the complete, non-truncated tracked-file tree at the current feature-branch head: 37 text files across documentation, runtime, tests, configuration, and workflow.
- Ran a heuristic content scan over those 37 files for common private-key headers, GitHub token formats, AWS access-key IDs, credential assignments, and credential-bearing URLs. **No matches were found.** This is a limited pattern scan, not a comprehensive secret/PII assessment; it does not cover every token format, binary assets, Git history, deleted files, branches outside the inspected head, or semantic personal-data review.
- Runtime asset surface observed: Phaser 3.80.1 is loaded from jsDelivr in `public/index.html`. The game currently draws its environment procedurally; audio is synthesized through Web Audio API. No external font, image, or audio file URLs were found in the inspected runtime entry point and modules.
- Phaser is therefore the principal third-party runtime asset/CDN dependency currently identified. Its version is explicit, but the script tag has no Subresource Integrity hash and no self-hosted fallback. License/provenance evidence and CDN integrity strategy remain open before production release.
- No production asset manifest or approved runtime artwork/audio bundle exists yet. The existing environment shapes and generated tones remain prototype placeholders; do not describe them as final art or recorded sound assets.
