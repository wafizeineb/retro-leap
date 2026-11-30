# Retro Leap: Maze Crossover

A polished 2D retro platformer that transitions into a Pac-Man-style maze, built with plain HTML5 Canvas and ES modules.

## Play

```powershell
npm start
```

Then open `http://localhost:4173`.

`index.html` can also be opened directly in some browsers, but ES modules are most reliable over HTTP.

## Controls

### Platformer
- **Move:** Arrow keys or `A` / `D`
- **Jump:** `Space`, `W`, or `Up`

### Maze
- **Move:** Arrow keys or `WASD` (4 directions)

### Shooter
- **Move:** Arrow keys or `A` / `D`
- **Fire:** `Space`

### Global
- **Pause:** `P` or `Esc`
- **Start / Retry:** `Enter` or `Space`
- **Mute:** `M`

## Full run

1. Platformer: collect coins, stomp slimes, avoid spikes/pits, reach the flag.
2. Transition: short “ENTER THE MAZE” portal animation.
3. Maze: collect every pellet, use super coins to eat ghosts, avoid normal ghosts, reach the exit.
4. Transition: short “INVADERS INCOMING” animation.
5. Shooter: dodge enemy fire, shoot every invader, keep your lives.
6. Victory: final score and persistent best score are saved.

## Features

- Modular scene-based architecture (`title`, `platformer`, `transition`, `maze`, `shooter`)
- Retro pixel-art rendering and CRT scanline overlay
- Grid-based maze with connected corridors and impassable spike-walls
- Ghost state machine: `normal`, `frightened`, `eaten`
- Super coin power timer that mirrors the stomp mechanic
- Score, pellets, lives, timer, and persistent best score
- Synthesized Web Audio effects (no audio assets)
- Zero-dependency local server and Node tests
- Space Invaders shooter segment with waves, bullets, and shared lives/score
- Meme one-liners on title, pause, death, victory, coins, stomps, ghosts, and invaders

## Comedy Notes

Milestone `06-comedy-pass` adds meme-style one-liners without changing any mechanics. Key screens now say things like:

- **Title:** “Now with 40% more screaming”
- **Pause:** “Paused. The slimes are judging you silently.”
- **Death:** “You died. The slimes are charging rent.”
- **Transition:** “Coins became pellets. Slimes became ghosts. Sorry.”
- **Coin:** “COIN! YOUR ACCOUNTANT NOTICED.”
- **Ghost eaten:** “GHOST DELETED. RIP.”
- **Victory:** “You escaped. The ghosts filed a complaint.”

Short toasts appear near the bottom of the screen (above the CRT scanlines) and never block gameplay. Text stays within the 480×270 retro viewport.

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── milestone-from-issue.yml
├── .opencode/
│   └── skills/
│       ├── add-crossover/SKILL.md
│       ├── create-milestone/SKILL.md
│       ├── finalize-milestone/SKILL.md
│       ├── milestone-automation/SKILL.md
│       ├── milestone-status/SKILL.md
│       ├── playtest-crossover/SKILL.md
│       └── playtest-space-invaders/SKILL.md
├── milestones/
│   ├── 00-project-setup.md
│   ├── 01-core-architecture.md
│   ├── 02-flag-to-maze-transition.md
│   ├── 03-maze-grid-pellets-walls.md
│   ├── 04-ghosts-super-coin.md
│   ├── 05-crossover-polish-and-tests.md
│   ├── 06-comedy-pass.md
│   └── 07-space-invaders-crossover.md
├── scripts/
│   └── serve.mjs
├── src/
│   ├── core/
│   │   ├── audio.js
│   │   ├── constants.js
│   │   ├── input.js
│   │   └── utils.js
│   ├── game/
│   │   ├── Game.js
│   │   ├── Ghost.js
│   │   ├── MazeScene.js
│   │   ├── PlatformerScene.js
│   │   ├── Player.js
│   │   ├── ShooterScene.js
│   │   ├── TitleScene.js
│   │   └── TransitionScene.js
│   ├── levels/
│   │   ├── maze.js
│   │   └── platformer.js
│   ├── render/
│   │   ├── palette.js
│   │   └── sprites.js
│   ├── main.js
│   └── style.css
├── tests/
│   ├── core.test.mjs
│   ├── final-run.test.mjs
│   ├── game-flow.test.mjs
│   ├── ghosts.test.mjs
│   ├── maze.test.mjs
│   └── shooter.test.mjs
├── index.html
├── package.json
└── README.md
```

## Milestones

| Milestone | Branch | Status |
| --- | --- | --- |
| `00-project-setup` | `dev` | Completed |
| `01-core-architecture` | `feature/01-core-architecture` | Completed |
| `02-flag-to-maze-transition` | `feature/02-flag-to-maze-transition` | Completed |
| `03-maze-grid-pellets-walls` | `feature/03-maze-grid-pellets-walls` | Completed |
| `04-ghosts-super-coin` | `feature/04-ghosts-super-coin` | Completed |
| `05-crossover-polish-and-tests` | `feature/05-crossover-polish-and-tests` | Completed |
| `06-comedy-pass` | `feature/06-comedy-pass` | Completed |
| `07-space-invaders-crossover` | `feature/07-space-invaders-crossover` | Completed |

## Milestone Automation

Open a GitHub issue labeled `milestone` with this line in the body:

```text
Slug: 06-comedy-pass
Goal: Make Retro Leap funnier with meme one-liners.
```

The **Milestone From Issue** workflow automatically:

- creates `feature/<slug>` from `dev`
- creates `milestones/<slug>.md`
- creates a native GitHub Milestone and assigns the issue to it
- opens a regular PR `feature/<slug>` → `dev`
- comments links back on the issue

Optional `Scope:` and `Acceptance Criteria:` bullet lists in the issue body are copied into the milestone file. The workflow is idempotent: duplicate slugs are skipped with a comment. You can also re-run it manually from Actions → **Milestone From Issue** → **Run workflow**.

## Local Skills

- `add-crossover` - reusable playbook for adding another game segment with a milestone branch, tests, docs, and a playtest skill.
- `create-milestone` - creates one milestone file plus a dedicated feature branch from `dev`, then pushes to remote.
- `finalize-milestone` - completes the milestone file, merges the feature branch into `dev`, and pushes.
- `milestone-automation` - explains the GitHub issue → branch/file/Milestone/PR workflow.
- `milestone-status` - reports milestone statuses and local/remote branch state.
- `playtest-crossover` - runs automated checks and a manual QA checklist before finalizing.
- `playtest-space-invaders` - verifies the shooter segment and the full three-stage chain.

## Branch Rules

- One markdown file per milestone in `milestones/`.
- One dedicated feature branch per milestone.
- Feature branches are created **only from `dev`**.
- Finalized milestones merge into `dev`; `main` is for explicit releases only.

Remote: `https://github.com/wafizeineb/retro-leap`

## Tests

```powershell
npm test
```

The suite covers core helpers, scene flow/state preservation, maze connectivity/collision, ghost states, super-coin behavior, and full-run completion/best-score persistence.
