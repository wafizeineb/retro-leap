---
name: Add Crossover
description: Reusable engineering playbook for adding another game segment to the Retro Leap crossover chain, from milestone branch through tests and docs.
---

# Add Crossover

Use this skill for every new crossover game added to Retro Leap. It preserves the milestone-driven software engineering workflow and keeps each new segment consistent with the existing architecture.

## Workflow

1. **Create the milestone first**
   - Follow `create-milestone` locally: create `feature/<slug>` from `dev` only, add `milestones/<slug>.md`, commit, and push.
   - Never branch from `main`. Never merge to `main` unless explicitly asked.

2. **Add a dedicated scene module**
   - Create `src/game/<Name>Scene.js` exporting a class with `name`, `reset()`, `update(dt)`, and `draw(ctx)`.
   - Keep game logic pure and DOM-free so Node tests can drive it directly.
   - Reuse `game.addScore`, `game.showToast`, `game.audio`, and `game.killPlayer` instead of duplicating scoring/lives logic.

3. **Wire the flow through transitions**
   - Route entry and exit with `game.startTransition(target)`; `TransitionScene.reset(target)` calls `game.startMaze()`, `game.startShooter()`, or the next segment.
   - Update `src/core/constants.js` (`SCENE`, `STATE`) only when a genuinely new scene/state is needed.
   - Preserve score, lives, checkpoint snapshots, and pause/death/retry across segments.

4. **Test before documenting**
   - Add unit tests for the new scene (movement bounds, scoring, collisions, death/retry, win condition).
   - Update `tests/final-run.test.mjs` so the full chain reaches victory through every segment.
   - Run `npm test` and `node --check` on all JS files; both must be clean.

5. **Add the matching playtest skill**
   - Create `.opencode/skills/playtest-<slug-short>/SKILL.md` with a browser checklist for the new segment.
   - Update `README.md`: flow, features, project structure, milestones table, and skills list.

6. **Finalize**
   - Run the playtest skill, then follow `finalize-milestone`: mark the milestone file Completed, merge into `dev`, and push. Leave `main` untouched.

## Rules

- One milestone file and one feature branch per crossover.
- One scene module per game; no monolithic `Game.js` game logic.
- No external assets or dependencies: Canvas primitives and synthesized Web Audio only.
- Every new crossover ships with tests and its own playtest skill.
