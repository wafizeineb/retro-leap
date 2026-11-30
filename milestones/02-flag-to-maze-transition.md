# Milestone: Flag-to-Maze Transition

- **ID:** 02-flag-to-maze-transition
- **Branch:** feature/02-flag-to-maze-transition
- **Status:** In Progress
- **Created:** 2026-11-30

## Goal

Turn the platformer flag into a portal that starts a new maze stage instead of ending the game.

## Scope

- [ ] Add a `TransitionScene` with a short portal animation and sound
- [ ] Add a base `MazeScene` with 4-direction movement and fixed camera
- [ ] Change flag collision to trigger transition instead of final victory
- [ ] Preserve score/lives across the transition
- [ ] Make death/retry scene-aware (retry the maze, not the platformer)

## Acceptance Criteria

- [ ] Touching the flag shows an “ENTER THE MAZE” transition
- [ ] Transition automatically starts the maze stage
- [ ] Score/lives carry over into the maze
- [ ] Death in the maze retries the maze while lives remain
- [ ] Platformer still works independently and final victory is postponed

## Notes

- This milestone establishes scene flow; maze mechanics are added in later milestones.

## Completion

- **Completed:** 
- **PR/Merge:** 
- **Summary:** 
