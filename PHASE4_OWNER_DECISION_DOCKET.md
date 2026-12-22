# AETHERBOUND — PHASE 4 OWNER DECISION DOCKET

Status: prepared for owner review. This is a decision aid, not a canon change. Recommendations are editorial proposals only; no proposal is active until explicitly approved.

| ID | Decision required | Evidence / impact | Suggested default for review (not canon) |
|---|---|---|---|
| D-01 / C-01, C-19 | Define causal chronology of The Fracture, ancient reactor failure, Aether-Corp experiments/sabotage, and Void cleansing system. | Grand Plot, S1 E10–11, revised S3 E7, final S4 E3. | Separate ancient reactor catastrophe from later Aether-Corp attempts to reproduce/exploit the system; explicitly define sabotage's role. |
| D-02 / C-02, C-15 | Decide how the 12-episode S1 outline relates to Web Novel Bab 1–10 and where first Shard union occurs. | S1 gold Core finale vs novel Hybrid/Violet, Valerius/Sovereign battle and early convergence; S2 opens after union. | Treat Web Novel as expanded narrative requiring approved adaptation map; do not silently replace the outline. Place first union explicitly in approved finale/transition. |
| D-03 / C-04, C-21 | Define Core taxonomy and Hybrid fusion inputs. | Blue Core is Legacy; red Core is second Master Core; Bab 8 calls both Master Cores; catalog says Hybrid is two Master Cores. | Separate activation state (Dormant), provenance/type (Legacy), power class (Master), and composite state (Hybrid) only if owner approves; explicitly classify blue Core and fusion inputs. |
| D-04 / C-12, C-22 | Define Celestial Relic, Celestial Core, and Omni-Anchor relationship. | S3 calls Celestial Relic armor tier; asset list calls Celestial Core; Omni-Anchor is Frame-Relic G01 with Dual-Core Housing. | Consider layered model: Core = energy source, Frame = chassis, Relic = integrated end-state system; document exact Aegis-Zero Hybrid → Omni-Anchor transition. |
| D-05 / C-03 | Approve editorial alignment of Web Novel Bab 9 Weaver depiction. | Bab 9 contains old depiction and internal note permits adjustment; latest profile/Anti-TVA/S4 final define Bio-Digital Maintenance Unit / Unit 00. | Retain latest Bio-Digital Maintenance Unit direction; revise Bab 9 only in separate approved editorial pass. |
| D-06 / C-05, C-17 | Decide whether S1 Sovereign flagship and S4 Project Sovereign are same platform/project and set scale. | Bab 10, S4 E7–9, asset catalog moon-scale Mega-Frame. | Treat as one evolving platform/project only if approved; distinguish vessel, project, and server subsystem. |
| D-07 / C-11 | Clarify Elara's outcome after S3 tactical sacrifice. | S3 E10 says sacrifice; S4 E8 has Elara leading ground defense. | Make sacrifice costly but survivable unless owner intends another continuity mechanism; source does not explicitly state death. |
| D-08 / C-13 | Define relation between Core of Wrath's “The Purge” and ancestral Void cleansing system. | Web Novel Bab 8 vs revised S3 E7. | Keep distinct protocols with a documented historical relationship unless source review confirms identity. |
| D-09 / C-06, C-18 | Standardize S4 finale naming and Kaelen's post-reboot consciousness. | S4 E10 title says The Hard Reset; body says Hard Reboot; E12/profile describe Kaelen as Spire maintenance OS/guardian. | Use “The Hard Reset” as event label and “Hard Reboot” as operation if approved; define continuity of Kaelen's consciousness. |
| D-10 / C-07 | Decide current status of Void Cult. | Asset list includes it; current S4 final omits it; old S4 draft is superseded. | Keep unconfirmed/archival; do not insert into revised S4 without approval. |
| D-11 / C-20 | Decide Great Vault status after absence from revised S3 and S4. | Grand Plot S3 vs revised S3 outline. | Mark deferred/undetermined rather than deleted until owner decides. |
| D-12 / C-08, C-14 | Decide whether NFT/blockchain, persistent marketplace, and mass multiplayer raids are game requirements. | Narrative/investor notes vs current `GAME_DESIGN.md` baseline. | Keep blockchain/NFT and MMO raid architecture out of implementation until separately approved. |
| D-13 / C-23 | Approve complete location/entity/resource registry for S2–3. | The Bastion, Ghost Market, Rift-Site 07, Nova Hope, Void Essence, Hollow King, Celestial Shards, Heart of the Void. | Classify each as location, faction, entity, resource, or encounter label without inventing geography/backstory. |
| D-14 / C-24, C-25 | Define DCR and Omni-Anchor metric boundaries. | Neural Bridge permanent damage vs 100% DCR stability; Frame stability vs host biological strain. | Separate system stability, neural integrity, thermal load, and biological risk; identify narrative-only values. |
| D-15 | Decide whether to rewrite public Git history to remove an unnecessary owner-profile note from historical `AI_HANDOVER.md` blobs. | Current HEAD sanitized; repository is Public and historical commits may retain earlier text. | Do not rewrite without explicit authorization; if approved, coordinate history rewrite and PR ref update, and consider existing clones/forks. |
| D-16 | Decide disposition of root legacy prototype `index.html`, `src/`, and `style.css`. | Wrangler/test runtime uses `public/`; root files are not active runtime but remain public. | Keep untouched until owner chooses archive/delete. |
| D-17 | Confirm publication scope and document the repository visibility decision. | Repository is already Public; current content and reachable history are accessible. | **Visibility decision approved by owner: keep the repository Public.** Separate semantic review of which source/documents are appropriate for public distribution remains an audit task; this is not a request to change visibility. |

## Approval procedure

Approve suggested defaults only where explicitly acceptable; otherwise identify D-IDs and provide alternatives. D-17 is partially resolved: the owner explicitly confirmed the repository must remain Public. This does not approve canon changes, historical Git rewrites, or deletion of legacy files. No such changes will occur without separate explicit approval.


## Status refresh — 2026-12-22

- D-17 remains resolved: repository visibility stays Public.
- D-01–D-14 remain owner decisions. No suggested default is active unless explicitly approved.
- D-15 (public Git history rewrite) and D-16 (root legacy prototype disposition) remain owner decisions; no rewrite or deletion has been performed.
- PR #9 dependency integrity, PR #12 asset runtime adapters, PR #13 combat feedback modularization, and PR #14 world-config/mobile QA are merged to main.
- PR #5 is closed as superseded by PR #12. PR #1 is still a divergent legacy branch and is being selectively superseded; its history will not be merged or rewritten.
- The reachable-history heuristic scanner is being restored through PR #15. Its initial scan on the PR checkout inspected 729 text blobs, skipped 0 binary/oversized blobs, and found 0 heuristic credential patterns. This does not replace semantic PII review.
- The decision docket is an aid for owner review only. It does not authorize canon edits, public-history rewrites, or legacy-file deletion.


## Source-archive privacy metadata check — 2026-12-22

- The two Library source ZIPs were re-materialized and rechecked byte-for-byte: both are 179,427 bytes with identical SHA-256 `91fd496492d41c1358c3dc4e14a9efb432a33a0ed1c1a5d20ec69bfc5e64f701`; each contains 28 entries (26 Markdown and 2 DOCX).
- Extracted text from all 28 entries was checked for email addresses, Indonesian/international phone patterns, credential URLs, private-key headers, and common credential formats. No matches were found in this heuristic pass. This is not a guarantee against every possible personal identifier or context-dependent disclosure.
- Both DOCX files have no embedded comments, tracked insertions/deletions, or custom-property parts. Their core properties do include a non-empty creator field; its value is intentionally not reproduced here. Do not publish the original DOCX/ZIP files until that metadata is reviewed and explicitly approved or sanitized.
- The source archives remain Library material and were not copied into the public Git repository. No source manuscript or metadata was modified.


## Public handover content review — 2026-12-22

- Replaced the stale active handover with a current engineering navigation guide and replaced the trailing-period legacy handover file with an archive notice.
- Removed unnecessary personal/workflow profile details and obsolete project-foundation instructions from these current public documents.
- No lore/canon, runtime behavior, Git history, or root legacy prototype files were changed. This does not resolve the separate D-15 historical-rewrite decision or D-16 root legacy-file disposition.


## Status correction — 2026-12-22

- PR #17 is now merged into main at `f75dbdb`; current CI runs include reachable-history heuristic scanning.
- PR-head scan: 744 text blobs, 0 skipped binary/oversized blobs, 0 heuristic findings. This does not close semantic PII review or resolve D-15.
- PR #16 carries this docket into main along with source traceability and a sanitized public handover. Its current-head CI and Preview passed.
- D-01–D-16 remain owner-dependent; D-17 Public remains resolved.


## Status correction — 2026-12-22, after PR #18

- PR #18 merged at `30acff3`; ability tuning is now sourced from the registry rather than duplicate combat constants.
- PR #17 security scanner is merged and post-merge CI passed 94 smoke + 28 Chromium E2E; the scanner inspected 750 text blobs with 0 heuristic findings.
- PR #16 source maps, docket, dependency notices, README links, and sanitized handover passed current-head CI and Preview; merge is pending.
- PR #1 should be closed as superseded after PR #16 is merged; no divergent history is imported.
- D-01–D-16 remain owner-dependent. D-17 Public remains resolved.
