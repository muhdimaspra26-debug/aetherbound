# AETHERBOUND — AI HANDOVER

## Repository and source of truth
- Repository: https://github.com/muhdimaspra26-debug/aetherbound
- Visibility: Public, per owner decision D-17.
- Runtime: Phaser 3 + JavaScript + HTML5; Wrangler publishes `public/`.
- Stable integration branch: `main`. Work on focused feature branches and open pull requests targeting main.
- Read `PROJECT_STATUS.md`, `NEXT_TASK.md`, `DEVELOPMENT_PHASES.md`, and `PHASE4_AUDIT_CHECKPOINT.md` for current verified status.
- Read `PHASE4_OWNER_DECISION_DOCKET.md` and the source traceability maps for unresolved owner decisions and source conflicts.

## Project baseline
- Original Adventure Story RPG; not PvP-first.
- Visual target: 2.5D HD pixel art; exploration top-down 3/4; battle side-view 2.5D.
- Combat direction: hybrid real-time with tactical party commands.
- Active party target: three characters; alliance roster target: fifteen including Kaelen.
- Character recruitment is gameplay/story-led; equipment acquisition may include gacha, drops, crafting, quests, and bosses.
- Do not invent or establish canon. Test companions, dummy enemies, arena labels, and prototype combat values are non-canon unless explicitly approved.

## Runtime architecture
- Game runtime and public assets are under `public/`; root legacy `index.html`, `src/`, and `style.css` remain under owner decision D-16.
- Core exploration logic: `public/src/game-logic.js`; world config: `public/src/world-config.js`.
- Combat: `public/src/battle-logic.js`, `combat-actions.js`, `combat-events.js`, `combat-feedback.js`, and `battle-scene.js`.
- Party logic: `public/src/party-logic.js`.
- Audio: `public/src/audio-manager.js`; current sound is synthesized/dispatch-based, not production recordings.
- Asset runtime adapters and seven manifests exist. Four visual manifests catalogue 10 proposed records (0 approved, 0 integrated); three audio manifests remain empty. Candidate metadata is not production clearance or runtime-loadable content.

## Development and validation rules
1. Inspect current main and the exact feature branch before editing.
2. Keep work modular and use focused branches/PRs; do not commit directly to main.
3. Run relevant smoke tests, Chromium E2E, asset validation, and Cloudflare Preview checks before merging.
4. Merge only when current-head CI and required deployment checks succeed; prefer squash merge.
5. Distinguish code inspection, Node tests, Chromium E2E, physical Android tests, audible speaker output, Cloudflare Preview, and production runtime verification. Never claim one proves another.
6. Do not modify lore/canon without explicit owner approval.
7. Do not rewrite public Git history (D-15) or delete root legacy prototype files (D-16) without explicit approval.
8. Keep reports focused on verified milestones, actual test outcomes, blockers, and evidence-based Phase 4 progress.

## Current phase snapshot
- Main checkpoint 2026-12-27: commit `5982cbf95eb7115846c41baa1443c0467a2dd257`; PR #44 merged.
- Main CI run #628 passed 122/122 Node smoke tests, 38/38 Chromium E2E tests, history audit, and asset validation. Cloudflare Workers build for the same main commit passed; this is not independent production endpoint verification.
- PR #45 auto-advance target is still open and must pass current-head E2E and Workers build before merge.
- Phase 4 is in progress at 60%; consult `PHASE4_AUDIT_CHECKPOINT.md` for the latest gates.
- Phase 5 remains blocked until Phase 4 exit criteria are met.
- D-01–D-16 remain owner decisions/review gates; D-17 Public is resolved.
- Semantic publication review, production runtime verification, and production asset provenance remain distinct from CI and Preview checks.

This handover is a navigation and engineering guide, not a canon authority. If it conflicts with maintained project documents or source hierarchy, do not silently reconcile the conflict; record it for owner review.
