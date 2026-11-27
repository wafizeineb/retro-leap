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

## Files

- `index.html` - page shell and canvas
- `style.css` - retro UI styling
- `game.js` - game logic, rendering, input, audio
