# Aetherbound
**An Original Adventure Story RPG**

## Verified checkpoint — 2026-12-27

- PR #44 (companion guard interception tests) and PR #45 (automatic target advance after enemy defeat) are merged to `main`; latest main is `e774b270fd4ff5f11c2334f083991f6178a35348`.
- PR #45 current-head run #631 and post-merge main run #634 both passed **123/123 Node smoke tests** and **39/39 Chromium E2E tests**, reachable-history audit, and modular asset validation. The Cloudflare Workers build checks also passed.
- The asset catalog contains **10 proposed visual records** across four visual manifests. **0 are approved and 0 are integrated/runtime-loadable**; the three audio manifests remain empty. Candidate registration is not production asset clearance.
- Phase 4 remains **60%**. D-17 repository Public is resolved. D-01–D-14 canon/product choices, D-15 history rewrite, and D-16 root legacy disposition remain gated appropriately.
- Semantic publication review, asset provenance/redistribution rights, and independent production endpoint/runtime verification remain open. Phase 5 is blocked.
- PR #46 documentation refresh is open; its current head is being validated and has not yet merged.
- Chromium E2E is not physical Android QA; a successful Workers build is not independent production endpoint/runtime verification.

Aetherbound is an original adventure story RPG featuring a 2.5D HD pixel-art world, exploration, story-driven character recruitment, tactical real-time combat, equipment collection, and an evolving story.

## Game vision
- Genre: Adventure Story RPG
- Visual style: 2.5D HD pixel art
- Exploration camera: Top-down 3/4
- Battle camera: Side-view 2.5D
- Combat: Hybrid real-time combat (AI + tactical/manual commands)
- Active battle party: 3 characters
- Alliance roster: Up to 15 characters, including Kaelen
- Platforms: Android and PC browsers

## Core features planned
- Story-driven exploration, NPC interactions, and quests
- Character recruitment through story and activities (not character gacha)
- Alliance and character management
- Equipment collection; equipment gacha alongside drops, crafting, quests, and bosses
- Dungeons, bosses, headquarters, and progression systems

## Current prototype status
The battle test runtime includes a three-member test party (two companions are non-canon fixtures), selectable dummy enemies, target-specific attacks/FOCUS commands, Arc Pulse, independent multi-enemy AI, and dynamic aggro toward living party members. Combat actions, event derivation, and feedback presentation are separated into testable modules. World configuration is deeply immutable, and the browser suite covers mobile touch attack, skill, and dodge input. Latest verified feature-head validation: **123/123 smoke tests** and **39/39 Chromium E2E tests** passed on PR #45 run #631. Post-merge main run #634 also confirms the same 123/39 test totals. Browser automation is not a physical Android device test; test units/enemies remain non-canon.

## Repository prototype
The repository currently contains:
- Top-down exploration movement, obstacle collision, interaction prompts, multi-page test dialogue, and a test quest tracker.
- A side-view battle prototype with horizontal/lane movement, attack, guard, dodge, Arc Pulse ability/resource/cooldown, hitbox/hurtbox checks, enemy telegraph, HP, and result states.
- A three-slot battle party test runtime with AUTO, ATTACK, DEFEND, and FOCUS commands. Two companions are explicitly non-canon test units, not story recruits.
- A Web Audio prototype with volume/mute, combat and exploration cues, and managed synthetic ambience.
- Responsive DOM HUD and mobile controls.

All battle arenas, dummy characters, companion fixtures, test dialogue/quests, and combat numbers are technical placeholders, not approved canon or production assets.

## Automated validation
Latest completed feature-head validation is PR #45 run #631:
- Node.js smoke tests: **123 passed, 0 failed**.
- Playwright Chromium browser E2E: **39 passed, 0 failed**.
- Reachable-history audit and modular asset validation passed.
- Seven manifests are present: four visual manifests catalogue 10 proposed records; three audio manifests are empty. No proposed candidate is approved or integrated.
- The Cloudflare Workers build check for the PR #45 head passed. This does not establish independent production endpoint/runtime availability.

Chromium viewport/touch emulation is not a physical Android device test. Audio dispatch does not verify audible speaker output. A successful Workers build does not independently verify the production endpoint/runtime.

## Technology direction
- Phaser 3, JavaScript, HTML5
- GitHub
- Cloudflare Workers; D1/backend planned

## Project principles
1. Preserve Aetherbound's original identity and lore.
2. Build features incrementally and test before expanding.
3. Keep project documentation and AI handover updated.
4. Maintain milestone backups.
5. Do not change canon without approval.

See `PROJECT_STATUS.md`, `NEXT_TASK.md`, `AI_HANDOVER.md`, `DEVELOPMENT_PHASES.md`, `PHASE4_AUDIT_CHECKPOINT.md`, and `PHASE4_OWNER_DECISION_DOCKET.md` for current progress, gates, and continuation instructions. Source traceability is in `LORE_SOURCE_MATRIX.md`, `CROSS_SEASON_CONTINUITY_MAP.md`, `SEASON1_EPISODE_CHAPTER_MAP.md`, and `SEASON2_3_EPISODE_TRACEABILITY.md`; dependency terms are in `THIRD_PARTY_NOTICES.md`.


## Security audit status — 2026-12-22

The reachable Git-history heuristic scanner is now merged into the main CI workflow (PR #17, commit `f75dbdb`). Its PR-head audit scanned 744 text blobs with 0 skipped binary/oversized blobs and 0 heuristic findings; run #500 passed 94 smoke and 28 Chromium E2E tests. Post-merge main validation remains a separate check. This scan does not replace semantic PII review.


## Historical integration checkpoint — 2026-12-23

PR #16 source traceability and public handover cleanup and PR #20 decision consolidation were merged. This is a historical record; use the verified checkpoint at the top of this README and `PROJECT_STATUS.md` / `NEXT_TASK.md` for current status.
