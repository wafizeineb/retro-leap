# Milestone: Maze Grid, Pellets, and Walls

- **ID:** 03-maze-grid-pellets-walls
- **Branch:** feature/03-maze-grid-pellets-walls
- **Status:** Completed
- **Created:** 2026-11-30

## Goal

Replace the placeholder maze with a real Pac-Man-style grid containing pellets, super coins, impassable spike-walls, and an exit.

## Scope

- [x] Add a dedicated ASCII maze level module with parse/pathfinding helpers
- [x] Replace placeholder maze with grid-based tile collision
- [x] Add pellets and super coins with collection/scoring
- [x] Render spike-style impassable walls
- [x] Open the exit only after all pellets are collected
- [x] Add automated maze tests

## Acceptance Criteria

- [x] Maze map has consistent dimensions and fully connected walkable cells
- [x] Walls block player movement reliably
- [x] Pellets and super coins are collected and counted
- [x] Exit unlocks only after every pellet/super coin is collected
- [x] `npm test` passes with new maze tests

## Notes

- Ghosts and the super-coin power mechanic are finalized in Milestone 04.
- Spikes keep their platformer meaning; in the maze they are solid walls.

## Completion

- **Completed:** 2026-11-30
- **PR/Merge:** Merged into `dev`; remote feature branch retained
- **Summary:** Added a parsed ASCII maze with full connectivity, tile-based collision, pellet/super-coin collection, spike-style impassable walls, exit unlocking, and six new maze tests.
