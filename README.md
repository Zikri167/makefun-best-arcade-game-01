# NEON VORTEX — Arena Protocol

![make.fun competition badge](https://make.fun/badge/best-arcade-game-20261201-2000.svg)
![rank badge](https://make.fun/badge/best-arcade-game-20261201-2000/Zikri167/makefun-best-arcade-game-01/rank.svg)
![reward badge](https://make.fun/badge/best-arcade-game-20261201-2000/Zikri167/makefun-best-arcade-game-01/reward.svg)

Bounty page: https://make.fun/competitions/best-arcade-game-20261201-2000

A neon twin-stick arena shooter that runs on a single 1280×800 screen. You pilot
a lone interceptor inside a glowing arena while geometric invaders warp in from
the edges in escalating waves. Chain kills to push your score multiplier up to
x8, grab powerups, and face the rotating VORTEX CORE boss every five waves.

## How to play

- **Move:** WASD or arrow keys
- **Aim:** mouse (IJKL also works as a keyboard fallback)
- **Fire:** hold left mouse button or Space
- **Start:** Enter on the title screen
- **Pause:** P
- **Restart:** R after game over

You have 3 lives. Taking a hit costs one life (a shield powerup absorbs one
hit instead) and resets your multiplier. Clearing a wave awards a bonus and
opens the next, harder wave.

## Enemies

- **Chaser** (red triangle) — flies straight at you.
- **Weaver** (magenta diamond) — approaches in a sine weave.
- **Shooter** (orange square) — keeps its distance and fires slow bolts.
- **Splitter** (green hexagon) — breaks into two fast minis when destroyed.
- **Dasher** (cyan arrow) — flashes a telegraph, then lunges in a straight line.
- **VORTEX CORE** (boss, every 5 waves) — spiral fire, then radial bursts and
  summoned chasers once its hull drops below half.

## Powerups

- **S — Spread:** three-way shot for 9 seconds.
- **R — Rapid:** much faster fire rate for 9 seconds.
- **O — Shield:** one extra layer of protection.
- **B — Bomb:** clears every regular enemy on screen in a flash.

## Run it locally

Serve the game folder with the bundled static server, then open the printed
localhost address in a desktop browser:

    node serve.ts

Build the submission dossier (copies the game and screenshots and writes the
judge summary):

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

Everything is plain HTML, CSS and JavaScript modules under `game/` — no
libraries, no network requests, and all sound is synthesized with WebAudio.
