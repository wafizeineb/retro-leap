# Retro Leap

A small, polished 2D retro platformer built with plain HTML5 Canvas.

## Play

- Open `index.html` in a browser.
- Or run a local static server from this folder and open the served URL.

## Controls

- **Move:** Arrow keys or `A` / `D`
- **Jump:** `Space`, `W`, or `Up`
- **Pause:** `P` or `Esc`
- **Start / Retry:** `Enter` or `Space`
- **Mute:** `M`

## Goal

Collect coins, stomp slimes, avoid spikes and pits, and reach the flag at the end of the level.

## Features

- Retro pixel-art style canvas rendering
- Responsive page layout with CRT scanline overlay
- Title, pause, death, and level-clear screens
- Score, coin count, lives, timer, and persistent best score
- Simple synthesized sound effects (Web Audio, no external assets)
- Fixed-timestep game loop for consistent gameplay

## Project Structure

```text
.
├── .opencode/
│   └── skills/
│       ├── create-milestone/SKILL.md
│       └── finalize-milestone/SKILL.md
├── milestones/
│   └── 00-project-setup.md
├── src/
│   ├── game.js
│   └── style.css
├── index.html
└── README.md
```

## Milestone Workflow

- **One file per milestone** in `milestones/`.
- **One dedicated feature branch per milestone**, created **only from `dev`**.
- Use the local skills:
  - `create-milestone` - creates the milestone file and feature branch, pushes to remote.
  - `finalize-milestone` - updates milestone status after development, merges through `dev`, reflects remote.

Recommended branch flow: `feature/<milestone-slug>` -> `dev` -> (optional release) `main`.
