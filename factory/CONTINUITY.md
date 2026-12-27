# XTHINKMESTRE — Mandatory continuity protocol


## Mandatory cross-session continuity — 2026-12-27
Before implementation, create an authorized persistent GitHub project/branch and verify read/write access from an independent connector. Read factory/CONTINUITY.md and initialize a project-local HANDOFF.md from its template. Commit and push source, original and optimized assets, configuration and handoff after every functional milestone; never leave the only copy in a session sandbox. Keep approved versions and original client links untouched. If interrupted or usage-limited, the next authorized model must resume from the latest verified remote checkpoint, not restart. Never commit secrets or claim a checkpoint/deployment without verification. This is mandatory for every XTHINKMESTRE execution, not optional.

### Execution gates
1. Establish persistent authorized repository, isolated branch and project path before creating assets. Verify remote access; if unavailable, report blocker immediately.
2. Push source and assets incrementally, including originals, optimized variants, lockfiles, scripts and configuration without credentials. Use authorized storage for oversized assets and verify retrieval. Record variable names only.
3. At each functional milestone, update project-local HANDOFF.md in the same commit, push, and verify remote commit and files. Checkpoint before long operations and publication; do not rely on a final handoff when limits may interrupt execution.
4. On takeover, read AGENTS.md and project HANDOFF.md, inspect remote branch and latest commit, verify dependencies and actual deployment, then resume the highest priority unfinished task. Do not overwrite approved work or cancel active deployment unnecessarily.
5. Report blockers, actual test results and deployment separately. Never bypass platform usage limits or claim another model has access without verification.

### Project HANDOFF.md template
- Project / objective / acceptance criteria:
- Repository / branch / project path:
- Last verified remote checkpoint (commit or parent reference):
- Approved baseline / protected projects:
- Source and asset locations (originals and optimized):
- Build / test / deploy commands:
- Required environment variable names (no values):
- Completed milestones:
- Current task / exact next action:
- Remaining tasks in priority order:
- QA evidence / failures / blockers:
- Published URL / deployment status:
- Last update UTC:

A checkpoint is complete only after remote readback. A handoff is not a substitute for functional QA.
