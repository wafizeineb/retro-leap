# Milestone: Space Invaders Crossover

- **ID:** 07-space-invaders-crossover
- **Branch:** feature/07-space-invaders-crossover
- **Status:** Completed
- **Created:** 2026-11-30

## Goal

Extend Retro Leap's crossover chain with a Space Invaders shooter segment between the maze and final victory, while adding reusable engineering and playtest skills for each new crossover.

## Scope

- [x] Build `ShooterScene` with ship movement, player/enemy bullets, invader waves, collisions, and HUD
- [x] Wire the full flow: platformer → maze → shooter → victory, preserving score, lives, and checkpoints
- [x] Add automated tests for the shooter and the complete three-stage run
- [x] Add `add-crossover` and `playtest-space-invaders` skills
- [x] Update README flow, project structure, and skills documentation

## Acceptance Criteria

- [x] Full run reaches victory through platformer, maze, and shooter
- [x] Score/lives carry across segments and shooter death/retry works
- [x] `npm test` passes and all JS files pass `node --check`
- [x] Browser smoke test shows no console errors
- [x] Finalized into `dev`, not `main`

## Notes

- New segment is `src/game/ShooterScene.js`; transition targets are now configurable via `game.startTransition(target)`.
- Added skills: `add-crossover` (reusable engineering playbook) and `playtest-space-invaders` (segment verification checklist).
- Browser smoke test: Chromium at `http://localhost:4173`; title, maze exit → transition → shooter, shooter draw/update, no console errors.

## Completion

- **Completed:** 2026-11-30
- **PR/Merge:** `feature/07-space-invaders-crossover` → `dev` via `finalize-milestone`; `main` untouched
- **Summary:** Added a Space Invaders shooter stage after the maze with ship movement, cooldown-limited Space shooting, descending invader formation, enemy bullets, life loss/retry, score bonuses, toast jokes, and a shooter HUD. Updated the flow, tests (26/26 passing), README, and skills (24/24 JS files pass `node --check`). Victory now reads “CROSSOVER CLEAR!”.
