# Milestone: Flag-to-Maze Transition

- **ID:** 02-flag-to-maze-transition
- **Branch:** feature/02-flag-to-maze-transition
- **Status:** Completed
- **Created:** 2026-11-30

## Goal

Turn the platformer flag into a portal that starts a new maze stage instead of ending the game.

## Scope

- [x] Add a `TransitionScene` with a short portal animation and sound
- [x] Add a base `MazeScene` with 4-direction movement and fixed camera
- [x] Change flag collision to trigger transition instead of final victory
- [x] Preserve score/lives across the transition
- [x] Make death/retry scene-aware (retry the maze, not the platformer)

## Acceptance Criteria

- [x] Touching the flag shows an “ENTER THE MAZE” transition
- [x] Transition automatically starts the maze stage
- [x] Score/lives carry over into the maze
- [x] Death in the maze retries the maze while lives remain
- [x] Platformer still works independently and final victory is postponed

## Notes

- This milestone establishes scene flow; maze mechanics are added in later milestones.

## Completion

- **Completed:** 2026-11-30
- **PR/Merge:** Merged into `dev`; remote feature branch retained
- **Summary:** Added a dedicated transition state/scene, a base maze scene with four-direction movement, scene-aware retry, and automated tests proving flag transition and state preservation.
