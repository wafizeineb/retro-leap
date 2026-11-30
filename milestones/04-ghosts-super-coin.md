# Milestone: Ghosts and Super Coin

- **ID:** 04-ghosts-super-coin
- **Branch:** feature/04-ghosts-super-coin
- **Status:** In Progress
- **Created:** 2026-11-30

## Goal

Convert platformer slimes into maze ghosts and make the super coin mirror the stomp mechanic through a timed edible state.

## Scope

- [ ] Add a `Ghost` entity with normal/frightened/eaten states
- [ ] Implement grid-based ghost navigation and spawning
- [ ] Make normal ghost contact cost a life
- [ ] Make super coins activate a visible power timer
- [ ] Make frightened ghost contact eat the ghost for points
- [ ] Add flashing/eyes-only ghost visuals and sound cues
- [ ] Add automated ghost-state tests

## Acceptance Criteria

- [ ] Ghosts move through maze corridors without getting stuck
- [ ] Normal contact hurts the player
- [ ] Super coin puts every ghost into frightened state
- [ ] Frightened contact eats a ghost, scores points, and respawns it
- [ ] Power state expires visibly and returns ghosts to normal
- [ ] `npm test` passes with new ghost tests

## Notes

- This is the direct crossover mirror of the platformer stomp mechanic.

## Completion

- **Completed:** 
- **PR/Merge:** 
- **Summary:** 
