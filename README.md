# Aetherbound
**An Original Adventure Story RPG**

## Checkpoint otoritatif terbaru — 2026-12-22, commit bf107a7

- GitHub Actions run #385 / ID `50949426427`: **success**. Smoke tests **72/72**, Chromium Playwright E2E **28/28**, total **100/100** lulus.
- E2E terbaru mencakup mode Sektor 9: bootstrap mode, telegraph Ram, transisi tiga gelombang, AI Assist, serta layout mobile 390×844.
- Reachable Git-history heuristic scan: **583 text blobs**, 0 binary/oversized skipped, 0 temuan pada sembilan keluarga pola credential. Ini bukan semantic PII review.
- Cloudflare PR Preview head `28b41c6`: **Deployed** — https://36c02094-aetherbound.danpra1991.workers.dev . Ini Preview, bukan production deployment.
- PR #1 tetap Draft, open, belum merged; `main` tidak berubah.
- Fase 4 tetap **58%**. Owner decisions dan audit semantik yang tersisa belum ditutup.
- Batas validasi: Chromium mobile emulation bukan uji Android fisik; dispatch audio bukan bukti keluaran speaker. Sprite produksi Kaelen/musuh belum diimpor; Sektor 9 masih menggunakan rig prosedural sebagai placeholder.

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
The battle test runtime includes a three-member test party (two companions are non-canon fixtures), selectable dummy enemies, target-specific attacks/FOCUS commands, Arc Pulse, independent multi-enemy AI, and dynamic aggro toward living party members. The optional **Sektor 9 · 3 Gelombang** mode reuses the main Phaser combat runtime and adds a three-lane industrial arena, three sequential enemy waves, Ram/Laser/Slam telegraphs, a three-hit combo, energy costs/gains, Perfect Guard/Dodge, and hybrid AI Assist with manual override. Combat action resolution, event derivation, and presentation feedback remain separated into testable modules. The mode currently uses procedural placeholder character/enemy rigs; production sprite sheets have not yet been imported. Latest completed GitHub Actions run #385 passed **72/72 smoke tests** and **28/28 Chromium E2E tests**. The workflow actions remain pinned to immutable SHAs. Browser automation is not a physical Android device test, and the current test units/enemies are not story canon.

## Repository prototype
The repository currently contains:
- Top-down exploration movement, obstacle collision, interaction prompts, multi-page test dialogue, and a test quest tracker.
- A side-view battle prototype with horizontal/lane movement, attack, guard, dodge, Arc Pulse ability/resource/cooldown, hitbox/hurtbox checks, enemy telegraph, HP, and result states.
- A three-slot battle party test runtime with AUTO, ATTACK, DEFEND, and FOCUS commands. Two companions are explicitly non-canon test units, not story recruits.
- A Web Audio prototype with volume/mute, combat and exploration cues, and managed synthetic ambience.
- Responsive DOM HUD and mobile controls.

All battle arenas, dummy characters, companion fixtures, test dialogue/quests, and combat numbers are technical placeholders, not approved canon or production assets.

## Automated validation

Latest completed GitHub Actions run #385 (branch head `28b41c6`):
- Node.js smoke tests: **72 passed, 0 failed**.
- Playwright Chromium browser E2E: **28 passed, 0 failed**.
- Total: **100/100 automated tests passed**.
- Dependency install: `npm ci` from the committed `package-lock.json` passed.
- Git-history heuristic scan: **583 reachable text blobs**, 0 binary/oversized blobs skipped, 0 heuristic findings across nine credential-pattern families.
- Sektor 9 browser coverage includes three-wave progression, telegraph rendering, AI Assist toggle, and mobile viewport overflow checks at 390×844.
- Chromium mobile emulation is not a substitute for a physical Android device test. Audio dispatch does not verify audible output on every device. Cloudflare Preview does not prove production deployment.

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


The original lore archive has been reopened and its SHA-256 verified. It contains 28 entries (26 Markdown sources and 2 DOCX compilations); see `LORE_SOURCE_MATRIX.md`. `SEASON1_EPISODE_CHAPTER_MAP.md` maps the 12-episode outline against the 10 Web Novel chapters, while `CROSS_SEASON_CONTINUITY_MAP.md` records transitions and 10 additional continuity flags without changing canon.

The Git-history heuristic scan in run #339 covered 480 reachable text blobs, skipped no binary or oversized blobs, and returned zero findings across nine credential-pattern families. This does not replace semantic PII review or confirmation that every intended ref was fetched. A current recursive tree at commit `a676b79` contains 41 tracked blobs; historical 40/40 current-tree scan counts refer to an earlier snapshot and are not presented as current coverage.

Cloudflare Workers Builds remains a separate open gate: the external `Workers Builds: aetherbound` check failed on commit `5dea43a`, while GitHub Actions run #339 passed. Workers Builds settings and logs are managed separately from repository CI; no successful deployment is claimed.


Season 1's 12-episode outline has been mapped against the 10 Web Novel chapters in `SEASON1_EPISODE_CHAPTER_MAP.md`. The map records gaps and divergences without changing source narrative.


Current-tree heuristic scan at commit `4ebff5b` covered 42/42 tracked file blobs with no matches for tested patterns. Cloudflare Workers Builds failed separately on this commit; the private build log is not exposed in the GitHub check summary, so deployment remains unverified.


The current-tree heuristic scan at `a74c84f` covered 43/43 tracked file blobs. Cloudflare Workers Builds failed separately on this commit (build ID `697f8c95-d9ea-4f58-ac83-481573f2ce43`); deployment remains unverified.


`CROSS_SEASON_CONTINUITY_MAP.md` records transitions and unresolved continuity flags across all four Seasons. Run #347 passed 89/89 with 507 reachable text blobs scanned and zero heuristic findings. Cloudflare Workers Builds failed separately on this commit; deployment remains unverified.


Latest branch-head verification: GitHub Actions run #349 / ID `50764612487` passed all 89 automated checks and scanned 514 reachable text blobs with zero heuristic secret-pattern findings. The separate Cloudflare Workers Builds check failed on this same head (build ID `9108ef94-bba8-4746-876a-421acf66cbda`); its private build log is not exposed in GitHub, so no deployment is claimed. See `PHASE4_REVIEW.md`.
