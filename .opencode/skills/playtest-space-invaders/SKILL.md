---
name: Playtest Space Invaders
description: Verify the Space Invaders shooter segment and the full three-stage Retro Leap crossover before finalizing the 07-space-invaders-crossover milestone.
---

# Playtest Space Invaders

Use this skill before finalizing any milestone that changes the shooter segment. It complements the general `playtest-crossover` skill.

## Automated checks

```powershell
npm test
```

All tests must pass, including `tests/shooter.test.mjs` and the three-stage chain in `tests/final-run.test.mjs`. Then:

```powershell
npm start
```

Open `http://localhost:4173` in Chromium and check the browser console for errors.

## Shooter checklist

- [ ] After clearing the maze, an “INVADERS INCOMING” transition appears
- [ ] The transition leads into a starfield shooter with a ship at the bottom
- [ ] Left/right arrows and `A`/`D` move the ship, clamped inside the screen
- [ ] `Space` fires upward bullets with a short cooldown
- [ ] Invader formation shifts sideways and descends at the screen edges
- [ ] Destroyed invaders award points and show a toast line
- [ ] Enemy bullets appear and cost a life on hit
- [ ] Invaders reaching the ship row cost a life
- [ ] Death/retry resets the wave while keeping the run alive
- [ ] Clearing all invaders shows “CROSSOVER CLEAR!” and updates best score
- [ ] `P`/`Esc` pauses and resumes; `M` toggles sound
- [ ] HUD (score, lives, invaders, wave) stays readable at 480×270

## Full-chain regression

- [ ] Platformer → flag → maze → exit → shooter → victory completes in one run
- [ ] Score and lives carry across every segment
- [ ] No console errors in Chromium

## Reporting

Record failed checks explicitly. Do not mark the milestone complete with failing checks, and mention the browser name plus console status in the milestone file.
