[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/iglurbae/makefun-point-and-click-game/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/iglurbae/makefun-point-and-click-game/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

# Wren & the Last Lantern

An original point-and-click adventure for the [make.fun best point-and-click game bounty](https://make.fun/c/best-point-and-click-game-20261206-2000). Dusk is falling, the storm is an hour off, and the great brass lantern is dark. Help Wren light it — and bring little Pip the moth home.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: every file the game loads lives under `game/`, and all art is drawn in code on canvas, all sound synthesised with WebAudio.

## The puzzle

- The oak drawer is locked — the brass key opens it, and the oil can is inside.
- The honey pot sits on the high shelf. Bramble the cat guards the cushion — and Bramble has never once refused honey.
- Under the cushion: the spare wick. Oil, then wick, then one spark of flint on the lantern.
- Bramble remembers the honey. Pip remembers the dark. Click Wren herself any time for a hint.

## Controls

- **Mouse:** click a hotspot to look or walk to it; click an inventory item, then a hotspot, to use it. Right-click / `Esc` puts an item away.
- **Keys:** `1–5` select an inventory item, `H` asks Wren for a hint, `M` mutes, `Enter` / `Space` starts or restarts.

## Layout

- `game/index.html` — the page; `game/src/main.js` — boot and loop; `game/src/puzzles.js` — the puzzle rules; `game/src/dialogue.js` — every spoken line; `game/src/paint.js` — all the painted art; `game/src/render.js` — scene, dialogue bar, inventory strip and panels; `game/src/input.js` — mouse and keyboard; `game/src/audio.js` — synthesised sounds; `game/src/config.js` — tuning, palette and hotspots; `game/src/shots.js` — the staged screenshot scenes.
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game's own code in headless Chromium (`shots.json` lists the `?shot=` scenes).

## License

MIT — see [LICENSE](LICENSE).
