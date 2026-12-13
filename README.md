# The Lantern Tide

![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/kansudo/best-fishing-game-20261213-1200/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/kansudo/best-fishing-game-20261213-1200/reward.svg)

A complete, original fishing game for the [make.fun "Make the best fishing game" bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).
It plays offline in a desktop browser from static files — open `game/index.html`
through any static server. No network requests, no build step, no libraries:
every fish, sky and sound is drawn and synthesized in code.

![The Lantern Tide cover](screenshots/1-cover.jpg)

## How it plays

Hold **SPACE** (or the mouse) to charge your cast, release to throw. Choose
your depth with **Q/E**, work the lure with **W**, and read the bobber: nibbles
tease, the plunge means **strike**. Then the fight: hold to reel, ease off
when the fish surges, steer with **A/D** against its run, and keep the line
tension in the green — mashing snaps the line. Landed fish go in the basket;
the catch log shows what the day was worth, and the tackle shop turns coins
into rods, reels, line, lures and bait that genuinely change the cast.

## What's in the water

- **64 species**, each with its own painted shape, colours and pattern, size
  range, price, rarity, fight style (runner / diver / jumper / shaker /
  steady), preferred bait and lure, and the spots, hours, weather, seasons
  and depth band where it can be met
- **10 fishing spots** — willow pond, reed marsh, stonebridge river, mist
  lake, harbor pier, coral shallows, the deep channel, glacier tarn,
  mangrove creek, moonlit reservoir — each with its own sky, water, scenery
  and species pool, unlocked as you level
- **A living clock**: dawn, morning, midday, dusk and night change the sky,
  the light on the water and which fish bite; weather (clear / rain / fog /
  wind) and seasons drift day by day
- **Gear that matters**: 8 rods, 8 reels, 7 lines, 12 lures, 12 baits —
  cast distance, hook-set window, drag, line strength and species taste
- **24 quests, 30 badges**, a 64-species logbook with personal bests, daily
  summaries, and progress saved in the browser
- **4 modes**: Day Trip, Harbor Tournament (3-minute basket), Daily Water
  (one seeded day for everyone), Lantern Zen
- Synthesized WebAudio: water, casts, nibbles, reel clicks, splashes and a
  plucked melody that darkens at night (**M** mutes)

## Source layout

One file, one job, named for what it does:

- `game/src/data-fish.js` — the 64-species catalogue and bite-weight rules
- `game/src/data-places.js` — spots, gear, quests, badges, modes
- `game/src/game.js` — state and rules: cast, bite, fight, economy
- `game/src/scene.js` — sky, water, scenery, weather, the angler
- `game/src/fish-art.js` — paints every species from its catalogue row
- `game/src/ui.js` — catch log / shop / spots / logbook panel and HUD
- `game/src/audio.js` — synthesized sound and music
- `game/src/random.js` — seeded randomness (the daily water)
- `game/src/main.js` — canvas, input, render loop, screenshot scenes
- `tests/fishing.test.mjs` — 1,235 automated checks (`node tests/fishing.test.mjs`)
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to the
  output and writes `dossier.json` with the vendored make.fun library

## License

MIT — see [LICENSE](LICENSE).
