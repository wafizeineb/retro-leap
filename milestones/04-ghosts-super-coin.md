# Milestone: Ghosts and Super Coin

- **ID:** 04-ghosts-super-coin
- **Branch:** feature/04-ghosts-super-coin
- **Status:** Completed
- **Created:** 2026-11-30

## Goal

Convert platformer slimes into maze ghosts and make the super coin mirror the stomp mechanic through a timed edible state.

## Scope

- [x] Add a `Ghost` entity with normal/frightened/eaten states
- [x] Implement grid-based ghost navigation and spawning
- [x] Make normal ghost contact cost a life
- [x] Make super coins activate a visible power timer
- [x] Make frightened ghost contact eat the ghost for points
- [x] Add flashing/eyes-only ghost visuals and sound cues
- [x] Add automated ghost-state tests

## Acceptance Criteria

- [x] Ghosts move through maze corridors without getting stuck
- [x] Normal contact hurts the player
- [x] Super coin puts every ghost into frightened state
- [x] Frightened contact eats a ghost, scores points, and respawns it
- [x] Power state expires visibly and returns ghosts to normal
- [x] `npm test` passes with new ghost tests

## Notes

- This is the direct crossover mirror of the platformer stomp mechanic.

## Completion

- **Completed:** 2026-11-30
- **PR/Merge:** Merged into `dev`; remote feature branch retained
- **Summary:** Added grid-navigating ghosts with normal/frightened/eaten states, super-coin power timer, ghost-eating scoring chain, flashing visuals, eyes-only return state, and five new tests.
