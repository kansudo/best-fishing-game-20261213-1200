// Automated checks for The Lantern Tide: catalogue integrity, reachability of
// every species, gear/economy sanity, and simulated fights with a sensible
// reel policy. Run: node tests/fishing.test.mjs
import { FISH, TIMES, WEATHERS, SEASONS, biteWeight, poolFor } from '../game/src/data-fish.js';
import { SPOTS, RODS, REELS, LINES, LURES, BAITS, QUESTS, ACHIEVEMENTS, MODES } from '../game/src/data-places.js';
import { Game, timeOfDay } from '../game/src/game.js';

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks++;
  if (!cond) { failures++; console.error('FAIL:', label); }
}

// Density targets from the win gate.
ok(FISH.length >= 60, `species >= 60 (got ${FISH.length})`);
ok(SPOTS.length >= 8, `spots >= 8 (got ${SPOTS.length})`);
ok(RODS.length + REELS.length + LINES.length + LURES.length + BAITS.length >= 40, 'gear items >= 40');
ok(QUESTS.length >= 20, `quests >= 20 (got ${QUESTS.length})`);
ok(ACHIEVEMENTS.length >= 25, `achievements >= 25 (got ${ACHIEVEMENTS.length})`);
ok(MODES.length >= 3, `modes >= 3 (got ${MODES.length})`);

// Catalogue integrity.
const names = new Set();
for (const f of FISH) {
  ok(!names.has(f.name), `unique name ${f.name}`);
  names.add(f.name);
  ok(f.minKg > 0 && f.maxKg > f.minKg, `${f.name} size range`);
  ok(f.pricePerKg > 0, `${f.name} price`);
  ok(f.rarity >= 1 && f.rarity <= 5, `${f.name} rarity`);
  ok(f.spots.length >= 1 && f.spots.every((s) => s >= 0 && s < SPOTS.length), `${f.name} spots valid`);
  ok(f.times.every((t) => TIMES.includes(t)), `${f.name} times valid`);
  ok(f.weathers.every((w) => WEATHERS.includes(w)), `${f.name} weathers valid`);
  ok(f.seasons.every((s) => SEASONS.includes(s)), `${f.name} seasons valid`);
  ok(f.depth[0] >= 0 && f.depth[1] <= 1 && f.depth[0] < f.depth[1], `${f.name} depth band`);
  ok(['runner', 'diver', 'jumper', 'shaker', 'steady'].includes(f.fight), `${f.name} fight style`);
  ok(BAITS.some((b) => b.family === f.bait), `${f.name} bait family exists`);
  ok(LURES.some((l) => l.family === f.lure), `${f.name} lure family exists`);
  ok(f.note.length > 10, `${f.name} has a logbook note`);
}

// Every spot has a real pool at every hour; every species is reachable
// somewhere under its preferred conditions, and bait/lure matching matters.
for (const spot of SPOTS) {
  const speciesHere = FISH.filter((f) => f.spots.includes(spot.id));
  ok(speciesHere.length >= 7, `${spot.name} hosts >= 7 species (got ${speciesHere.length})`);
  for (const time of TIMES) {
    const pool = poolFor({ spot: spot.id, time, weather: 'clear', season: 'summer', depth: 0.5, bait: 'worm', lure: 'fly' });
    ok(pool.length >= 4, `${spot.name} at ${time} pool >= 4 (got ${pool.length})`);
  }
}
for (const f of FISH) {
  const cond = {
    spot: f.spots[0], time: f.times[0], weather: f.weathers[0], season: f.seasons[0],
    depth: (f.depth[0] + f.depth[1]) / 2, bait: f.bait, lure: f.lure,
  };
  const matched = biteWeight(f, cond);
  ok(matched > 0, `${f.name} reachable under preferred conditions`);
  const wrong = biteWeight(f, { ...cond, bait: 'zzz', lure: 'zzz' });
  ok(matched > wrong * 2, `${f.name} prefers its bait/lure (${matched.toFixed(1)} vs ${wrong.toFixed(1)})`);
  const wrongDepth = biteWeight(f, { ...cond, depth: (f.depth[0] + f.depth[1]) / 2 > 0.5 ? 0.02 : 0.98 });
  ok(matched > wrongDepth, `${f.name} depth band matters`);
}
for (const time of TIMES) {
  const active = FISH.filter((f) => f.times.includes(time)).length;
  ok(active >= 12, `${time} has >= 12 active species (got ${active})`);
}
for (const season of SEASONS) {
  const active = FISH.filter((f) => f.seasons.includes(season)).length;
  ok(active >= 25, `${season} has >= 25 active species (got ${active})`);
}

// Gear ladders: prices and power rise together, first item free.
for (const [label, items, stat] of [['rods', RODS, 'power'], ['reels', REELS, 'drag'], ['lines', LINES, 'strength']]) {
  ok(items[0].price === 0, `${label} starter is free`);
  for (let i = 1; i < items.length; i++) {
    ok(items[i].price > items[i - 1].price, `${label} price rises at ${items[i].name}`);
    ok(items[i][stat] > items[i - 1][stat], `${label} ${stat} rises at ${items[i].name}`);
  }
}
ok(LURES[0].price === 0 && BAITS[0].price === 0, 'starter lure and bait free');
ok(new Set(LURES.map((l) => l.family)).size >= 4, 'lure families >= 4');
ok(new Set(BAITS.map((b) => b.family)).size >= 6, 'bait families >= 6');

// Spots unlock in a sane order and cost more further out.
ok(SPOTS[0].unlockLevel === 1 && SPOTS[0].travelCost === 0, 'first spot open and free');
ok(Math.max(...SPOTS.map((s) => s.unlockLevel)) <= 9, 'all spots unlock by level 9');

// Quests reference real stats.
const probe = new Game({ shotMode: true, seed: 42 });
for (const q of QUESTS) ok(q.stat in probe.stats, `quest ${q.id} stat ${q.stat} exists`);
ok(timeOfDay(6.4) === 'dawn' && timeOfDay(12) === 'noon' && timeOfDay(22) === 'night', 'timeOfDay mapping');

// Simulated play: cast, wait, strike in the window, then fight with a
// read-the-surge policy (reel except during surges, steer against the run).
// A sensible angler should land most fish; mashing should do worse.
function simulate(seed, policy) {
  const g = new Game({ shotMode: true, seed });
  g.screen = 'play';
  g.level = 9;
  g.equipped = { rod: 4, reel: 4, line: 4, lure: 4, bait: 4 };
  let landed = 0, escaped = 0, casts = 0;
  for (let round = 0; round < 60; round++) {
    g.phase = 'idle';
    g.depthFrac = 0.2 + (round % 5) * 0.18;
    g.spot = SPOTS[round % SPOTS.length];
    g.hour = [6.4, 9, 12.5, 18, 21.5][round % 5];
    g.beginCharge();
    g.charge = 0.85;
    g.releaseCast();
    casts++;
    let guard = 0;
    while (g.phase !== 'idle' && guard++ < 4000) {
      const input = { reel: false, steer: 0 };
      if (g.phase === 'bite') g.strike();
      if (g.phase === 'fight' && g.hooked) {
        if (policy === 'read') {
          input.reel = g.hooked.surge <= 0;
          input.steer = -g.hooked.dir;
        } else {
          input.reel = true; // mash: never ease off, never steer
        }
      }
      const before = g.stats.caught;
      g.update(1 / 30, input);
      if (g.stats.caught > before) landed++;
      if (g.phase === 'landed') { g.landedCard.timer = 0; g.update(1 / 30, input); }
    }
    if (g.phase === 'idle' && g.stats.caught === landed) escaped++;
  }
  return { landed, casts };
}
const reader = simulate(1234, 'read');
const masher = simulate(1234, 'mash');
ok(reader.landed >= 35, `reading angler lands most fish (${reader.landed}/${reader.casts})`);
ok(reader.landed > masher.landed, `reading beats mashing (${reader.landed} vs ${masher.landed})`);

// Economy: a basket sells for the sum of its fish, quests pay out once.
const eco = new Game({ shotMode: true, seed: 7 });
eco.basket = [{ fishId: 0, kg: 1, value: 18 }, { fishId: 16, kg: 2, value: 40 }];
const coinsBefore = eco.coins;
eco.sellBasket();
ok(eco.coins === coinsBefore + 58, 'basket sale pays the sum of its fish');
ok(eco.basket.length === 0, 'basket empties after sale');

// Corrupted saves must never throw at boot or leave gear undefined:
// load() type-checks and clamps every field of the untrusted save.
const corruptSaves = [
  ['equipped out of range', { equipped: { rod: 99, reel: -3, line: 'x', lure: null, bait: 1.7 } }],
  ['owned empty object', { owned: {} }],
  ['owned/equipped wrong types', { owned: 'all', equipped: [1, 2] }],
  ['owned garbage indices', { owned: { rod: [0, 99, -1, 'a', 2.5, 2, 2] }, equipped: { rod: 2 } }],
  ['scalars wrong types', { coins: 'rich', xp: null, level: -5, day: 'tomorrow', season: 'monsoon' }],
  ['dex garbage', { dex: { 999: { count: 1, bestKg: 1 }, x: 5, 3: { count: 'a', bestKg: -1 }, 4: null } }],
  ['stats garbage', { stats: { caught: 'many', bestKg: -3, earned: 1e20, bogus: 7 } }],
  ['sets garbage', { spotsSeen: [99, 'a', 2], questsDone: ['q-first', 'nope', 3], achievements: ['First Splash', 'Nope'] }],
  ['save is an array', [1, 2, 3]],
  ['save is a string', 'hello'],
  ['save is a number', 42],
];
for (const [label, save] of corruptSaves) {
  globalThis.localStorage = { getItem: () => JSON.stringify(save), setItem() {} };
  let g = null;
  try { g = new Game({ seed: 5 }); } catch (err) { ok(false, `corrupt save (${label}) threw: ${err.message}`); }
  if (g) {
    ok(g.rod && g.reel && g.line && g.lure && g.bait, `corrupt save (${label}): gear getters defined`);
    ok(g.coins >= 0 && g.level >= 1 && g.day >= 1, `corrupt save (${label}): scalars clamped`);
    ok(['spring', 'summer', 'autumn', 'winter'].includes(g.season), `corrupt save (${label}): season valid`);
    ok(Number.isFinite(g.stats.caught) && g.stats.caught >= 0, `corrupt save (${label}): stats sane`);
    ok(Object.keys(g.dex).every((id) => Number(id) >= 0 && Number(id) < FISH.length),
      `corrupt save (${label}): dex ids real`);
  }
}
// A well-formed save still round-trips its progress.
globalThis.localStorage = {
  getItem: () => JSON.stringify({
    coins: 777, xp: 30, level: 4, day: 3, season: 'autumn',
    owned: { rod: [0, 1, 2], reel: [0, 1], line: [0], lure: [0, 1], bait: [0, 1, 2] },
    equipped: { rod: 2, reel: 1, line: 0, lure: 1, bait: 2 },
    dex: { 0: { count: 3, bestKg: 1.5 } }, stats: { caught: 9 },
    spotsSeen: [0, 1, 2], questsDone: ['q-first'], achievements: ['First Splash'],
  }),
  setItem() {},
};
const restored = new Game({ seed: 5 });
ok(restored.coins === 777 && restored.level === 4 && restored.season === 'autumn', 'valid save: scalars restored');
ok(restored.equipped.rod === 2 && restored.owned.rod.includes(2), 'valid save: gear restored');
ok(restored.stats.caught === 9 && restored.dex[0].count === 3, 'valid save: stats and dex restored');
ok(restored.questsDone.has('q-first') && restored.achievements.has('First Splash'), 'valid save: quests/badges restored');
delete globalThis.localStorage;

console.log(`\n${checks - failures}/${checks} checks passed; reader landed ${reader.landed}/${reader.casts}, masher ${masher.landed}/${masher.casts}`);
if (failures) process.exit(1);
