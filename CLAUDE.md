# Claude Code Instructions

Read `MISSION.md` and `AGENTS.md` before planning.

LibreMart is a near-zero-cost peer marketplace. The central server is a **description registry only**. Images stay on devices.

Use subagents for noisy exploration and review. Keep the main conversation on mission, plan, scope, verification, and handoff.

Before editing:

- summarize objective
- list allowed files
- list forbidden files
- list verification commands

After editing:

- summarize diff
- run verification
- update `docs/handoffs/` if work continues

Never upload media bytes to the registry. Never perform red-zone changes without explicit approval.
