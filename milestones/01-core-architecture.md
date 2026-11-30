# Milestone: Core Architecture Refactor

- **ID:** 01-core-architecture
- **Branch:** feature/01-core-architecture
- **Status:** Completed
- **Created:** 2026-11-30

## Goal

Split the monolithic game file into a modular, software-engineering-friendly structure without changing platformer gameplay.

## Scope

- [x] Split `src/game.js` into core, game, levels, and render modules
- [x] Introduce a scene interface for future platformer/maze transitions
- [x] Add zero-dependency local server and test scripts
- [x] Add a reusable playtest skill for the crossover
- [x] Preserve all current platformer behavior

## Acceptance Criteria

- [x] Game remains playable exactly as before the refactor
- [x] All modules load as ES modules with no console errors
- [x] `npm test` and `npm start` scripts exist and work
- [x] `.opencode/skills/playtest-crossover/SKILL.md` exists and is discoverable
- [x] Feature branch and milestone file are pushed to remote

## Notes

- No gameplay changes in this milestone.
- This is the foundation for the Pac-Man-style crossover.

## Completion

- **Completed:** 2026-11-30
- **PR/Merge:** Merged into `dev`; remote feature branch retained
- **Summary:** Replaced the monolithic game file with core/game/levels/render modules, scene-based state handling, ES module loading, zero-dependency server/test scripts, and a new `playtest-crossover` skill.
