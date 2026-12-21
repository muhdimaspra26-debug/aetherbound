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
The battle test runtime now includes a three-member test party (two companions are non-canon fixtures), two selectable dummy enemies, target-specific attacks/FOCUS commands, and Arc Pulse (energy, range validation, damage, cooldown, HUD, visual/audio feedback). Victory requires all targets to be defeated; both dummy enemies run independent movement, lane alignment, telegraph, and attack cycles; dynamic aggro targeting of companions remains future work. Latest GitHub Actions validation: 42/42 smoke tests and 24/24 Chromium browser E2E tests passed (run 50726327817, commit 5de2fe9). Browser automation is not a physical Android device test, and the current test units/enemies are not story canon.

## Repository prototype
The repository currently contains:
- Top-down exploration movement, obstacle collision, interaction prompts, multi-page test dialogue, and a test quest tracker.
- A side-view battle prototype with horizontal/lane movement, attack, guard, dodge, Arc Pulse ability/resource/cooldown, hitbox/hurtbox checks, enemy telegraph, HP, and result states.
- A three-slot battle party test runtime with AUTO, ATTACK, DEFEND, and FOCUS commands. Two companions are explicitly non-canon test units, not story recruits.
- A Web Audio prototype with volume/mute, combat and exploration cues, and managed synthetic ambience.
- Responsive DOM HUD and mobile controls.

All battle arenas, dummy characters, companion fixtures, test dialogue/quests, and combat numbers are technical placeholders, not approved canon or production assets.

## Automated validation
Latest GitHub Actions run `50723225163` (commit `fad1ad8`):
- Node.js smoke tests: **36 passed, 0 failed**
- Playwright Chromium browser E2E: **21 passed, 0 failed**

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

See `PROJECT_STATUS.md`, `NEXT_TASK.md`, and `AI_HANDOVER.md` for current progress and continuation instructions.
