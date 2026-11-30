# Milestone: Core Architecture Refactor

- **ID:** 01-core-architecture
- **Branch:** feature/01-core-architecture
- **Status:** In Progress
- **Created:** 2026-11-30

## Goal

Split the monolithic game file into a modular, software-engineering-friendly structure without changing platformer gameplay.

## Scope

- [ ] Split `src/game.js` into core, game, levels, and render modules
- [ ] Introduce a scene interface for future platformer/maze transitions
- [ ] Add zero-dependency local server and test scripts
- [ ] Add a reusable playtest skill for the crossover
- [ ] Preserve all current platformer behavior

## Acceptance Criteria

- [ ] Game remains playable exactly as before the refactor
- [ ] All modules load as ES modules with no console errors
- [ ] `npm test` and `npm start` scripts exist and work
- [ ] `.opencode/skills/playtest-crossover/SKILL.md` exists and is discoverable
- [ ] Feature branch and milestone file are pushed to remote

## Notes

- No gameplay changes in this milestone.
- This is the foundation for the Pac-Man-style crossover.

## Completion

- **Completed:** 
- **PR/Merge:** 
- **Summary:** 
