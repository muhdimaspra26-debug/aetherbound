# Aetherbound
**An Original Adventure Story RPG**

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
The battle test runtime includes a three-member test party (two companions are non-canon fixtures), two selectable dummy enemies, target-specific attacks/FOCUS commands, Arc Pulse, independent multi-enemy AI, and dynamic aggro toward living party members. Combat action resolution, event derivation, and presentation feedback are separated into testable modules. Latest completed CI run #324 (PR #1 merge-test commit for branch head `e6f1071`) passed **63/63 smoke tests** and **26/26 Chromium E2E tests**. Run #321 on the preceding documentation commit also passed the same 89 checks. The workflow's checkout v5, setup-node v5, and upload-artifact v6 actions are pinned to immutable SHAs and were exercised successfully in this run. Browser automation is not a physical Android device test, and the current test units/enemies are not story canon.

## Repository prototype
The repository currently contains:
- Top-down exploration movement, obstacle collision, interaction prompts, multi-page test dialogue, and a test quest tracker.
- A side-view battle prototype with horizontal/lane movement, attack, guard, dodge, Arc Pulse ability/resource/cooldown, hitbox/hurtbox checks, enemy telegraph, HP, and result states.
- A three-slot battle party test runtime with AUTO, ATTACK, DEFEND, and FOCUS commands. Two companions are explicitly non-canon test units, not story recruits.
- A Web Audio prototype with volume/mute, combat and exploration cues, and managed synthetic ambience.
- Responsive DOM HUD and mobile controls.

All battle arenas, dummy characters, companion fixtures, test dialogue/quests, and combat numbers are technical placeholders, not approved canon or production assets.

## Automated validation
Latest completed GitHub Actions run #336 (PR #1, branch head `a600d6a`):
- Node.js smoke tests: **63 passed, 0 failed**
- Playwright Chromium browser E2E: **26 passed, 0 failed**
- Dependency install: `npm ci` from the committed `package-lock.json` passed.
- Phaser 3.80.1 CDN script uses a verified SHA-384 SRI hash and `crossorigin="anonymous"`.
- Git-history audit: **467 text blobs scanned, 0 skipped, 0 heuristic findings** across nine credential pattern families.

Chromium viewport/touch emulation is not a substitute for testing on a physical Android device. Audio dispatch tests do not verify audible output on every device. Cloudflare deployment must be verified separately; a GitHub commit does not automatically prove that the latest build is live.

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

See `PROJECT_STATUS.md`, `NEXT_TASK.md`, `AI_HANDOVER.md`, and `THIRD_PARTY_NOTICES.md` for current progress, continuation instructions, and dependency notices.


## Development status
Work continues on feature branch `feature/combat-effects` through PR #1; `main` remains the stable integration branch. Phase 3 architecture stabilization is complete on the feature branch. Phase 4 data/security/design review is underway before production asset work. The repository is Public; review `PHASE4_REVIEW.md` for open audit items.


The current-tree heuristic secret-pattern scan covers all 36 tracked files with no matches for the tested patterns. This does not constitute a complete historical Git or semantic PII audit. Run #329 is validating the committed lockfile workflow.


A smoke-test assertion checks the Phaser CDN URL, integrity hash, and CORS mode. The current-tree scan covers 36/36 tracked files. Git-history run #336 scanned 467 reachable text blobs with zero findings across nine credential pattern families; semantic PII review and confirmation of every ref remain open.
