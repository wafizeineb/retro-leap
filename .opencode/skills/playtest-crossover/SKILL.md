---
name: Playtest Crossover
description: Run automated and manual verification for the Retro Leap platformer-to-maze crossover before finalizing a milestone.
---

# Playtest Crossover

Use this skill before finalizing any milestone that changes game code.

## Automated checks

1. Install nothing; the project is dependency-free.
2. Run tests from the project root:

```powershell
npm test
```

3. Start the local server:

```powershell
npm start
```

4. Open `http://localhost:4173` and play in a browser.

## Manual checklist

### Platformer phase

- [ ] Title screen appears and Enter/Space starts the game
- [ ] Left/right movement and jump work
- [ ] Coins increment score/coin counter
- [ ] Slimes can be stomped; side contact hurts
- [ ] Spikes and pits cost a life
- [ ] Pause/resume works with P/Esc
- [ ] M toggles sound

### Maze phase (when implemented)

- [ ] Touching the flag transitions into the maze
- [ ] Arrow keys/WASD move in all four directions
- [ ] Pellets are collected and counted
- [ ] Super coins activate a visible power timer
- [ ] Normal ghost contact costs a life
- [ ] Frightened ghost contact eats the ghost and scores points
- [ ] Walls block movement
- [ ] Exit opens after all pellets are collected
- [ ] Full run reaches victory and updates best score

## Reporting

- Record failed checks explicitly; do not mark a milestone complete with failing checks.
- Mention browser name and whether console errors appeared.
