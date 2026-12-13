// Game state and rules: the cast, the wait, the bite you must read, the fight
// you must not mash, and the economy of basket, shop, quests and logbook.
import { FISH, poolFor } from './data-fish.js';
import { SPOTS, RODS, REELS, LINES, LURES, BAITS, QUESTS, ACHIEVEMENTS } from './data-places.js';
import { makeRng, seedFromString } from './random.js';

export const TIME_NAMES = { dawn: 'Dawn', morning: 'Morning', noon: 'Midday', dusk: 'Dusk', night: 'Night' };

export function timeOfDay(hour) {
  if (hour < 5) return 'night';
  if (hour < 7.5) return 'dawn';
  if (hour < 11) return 'morning';
  if (hour < 15.5) return 'noon';
  if (hour < 19) return 'dusk';
  if (hour < 20.5) return 'dusk';
  return 'night';
}

const SAVE_KEY = 'lantern-tide-v1';

export class Game {
  constructor(opts = {}) {
    this.shotMode = !!opts.shotMode;
    this.rng = makeRng(opts.seed ?? ((Date.now() % 2147483647) || 7));
    this.events = [];
    this.screen = 'title';           // title | play
    this.tab = 'log';                // log | shop | spots | book
    this.shopFamily = 'rod';
    this.mode = 'day';
    this.spot = SPOTS[0];
    this.hour = 6.4;
    this.day = 1;
    this.weather = 'clear';
    this.season = 'spring';
    this.phase = 'idle';             // idle charging casting waiting bite fight landed
    this.charge = 0;
    this.chargeDir = 1;
    this.castX = 560;
    this.depthFrac = 0.45;
    this.bobber = { x: 560, y: 336, vy: 0, dip: 0 };
    this.lureY = 336;
    this.waitTimer = 0;
    this.nibbles = [];
    this.biteTimer = 0;
    this.incoming = null;            // fish approaching the lure
    this.hooked = null;              // { fish, kg, dist, stamina, tension, surge, dir, ... }
    this.message = '';
    this.messageTimer = 0;
    this.landedCard = null;
    this.ripples = [];
    this.particles = [];
    this.ambient = [];
    this.tournamentLeft = 0;
    this.summary = null;
    this.jigPulse = 0;
    this.streak = 0;
    this.resetProgress();
    if (!this.shotMode) this.load();
    this.seedAmbient();
  }

  resetProgress() {
    this.coins = 140;
    this.xp = 0;
    this.level = 1;
    this.owned = { rod: [0], reel: [0], line: [0], lure: [0], bait: [0] };
    this.equipped = { rod: 0, reel: 0, line: 0, lure: 0, bait: 0 };
    this.basket = [];                // { fishId, kg, value }
    this.log = [];                   // newest first, display rows
    this.dex = {};                   // fishId -> { count, bestKg }
    this.stats = {
      caught: 0, species: 0, bestKg: 0, perfect: 0, rare4: 0, rare5: 0, earned: 0,
      nightCaught: 0, rainCaught: 0, spotsVisited: 1, bestTournamentKg: 0, bestStreak: 0, jumpers: 0,
    };
    this.spotsSeen = new Set([0]);
    this.questsDone = new Set();
    this.achievements = new Set();
    this.dayCaught = 0;
    this.dayKg = 0;
    this.dayEarned = 0;
  }

  get time() { return timeOfDay(this.hour); }
  get rod() { return RODS[this.equipped.rod]; }
  get reel() { return REELS[this.equipped.reel]; }
  get line() { return LINES[this.equipped.line]; }
  get lure() { return LURES[this.equipped.lure]; }
  get bait() { return BAITS[this.equipped.bait]; }
  basketKg() { return this.basket.reduce((s, b) => s + b.kg, 0); }
  basketValue() { return this.basket.reduce((s, b) => s + b.value, 0); }

  emit(name, arg) { this.events.push([name, arg]); }
  say(text, secs = 3.2) { this.message = text; this.messageTimer = secs; }

  seedAmbient() {
    this.ambient = [];
    const pool = poolFor(this.conditions(0.5));
    for (let i = 0; i < 10; i++) {
      const entry = pool.length ? this.rng.weighted(pool) : { fish: FISH[0] };
      this.ambient.push({
        fish: entry.fish,
        x: this.rng.range(300, 920),
        y: this.rng.range(392, 740),
        dir: this.rng.chance(0.5) ? 1 : -1,
        speed: this.rng.range(14, 42),
        kg: this.rng.range(entry.fish.minKg, Math.min(entry.fish.maxKg, entry.fish.minKg * 3)),
        phase: this.rng.range(0, 9),
      });
    }
  }

  conditions(depthFrac) {
    return {
      spot: this.spot.id, time: this.time, weather: this.weather, season: this.season,
      depth: depthFrac, bait: this.bait.family, lure: this.lure.family,
    };
  }

  startMode(mode) {
    this.mode = mode;
    this.screen = 'play';
    this.phase = 'idle';
    this.summary = null;
    if (mode === 'daily') {
      const today = new Date();
      const key = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
      this.rng = makeRng(seedFromString('lantern-tide-' + key));
      this.spot = SPOTS[this.rng.int(0, 4)];
      this.hour = [6.2, 8.5, 12.5, 17.8, 21.5][this.rng.int(0, 4)];
      this.weather = this.rng.pick(['clear', 'rain', 'fog', 'wind']);
      this.season = this.rng.pick(['spring', 'summer', 'autumn', 'winter']);
      this.say(`Daily Water: ${this.spot.name}, ${TIME_NAMES[this.time].toLowerCase()}, ${this.weather}. Same for every angler today.`, 5);
    } else if (mode === 'tournament') {
      this.tournamentLeft = 180;
      this.say('Harbor Tournament: three minutes. Heaviest basket takes the day!', 4);
    } else if (mode === 'zen') {
      this.say('Lantern Zen. No clock, no score — just the water.', 4);
    } else {
      this.say('Hold SPACE or the mouse to charge your cast. Release to throw.', 4.5);
    }
    this.markSpotSeen();
    this.seedAmbient();
    this.emit('ui');
  }

  markSpotSeen() {
    this.spotsSeen.add(this.spot.id);
    this.stats.spotsVisited = this.spotsSeen.size;
  }

  travel(spot) {
    if (this.level < spot.unlockLevel) { this.say(`${spot.name} opens at level ${spot.unlockLevel}. Keep fishing!`); return; }
    if (this.spot.id === spot.id) return;
    if (this.coins < spot.travelCost) { this.say(`The boat to ${spot.name} costs ${spot.travelCost} coins. Sell some fish first.`); return; }
    this.coins -= spot.travelCost;
    this.spot = spot;
    this.phase = 'idle';
    this.hooked = null; this.incoming = null;
    this.hour = Math.min(23.4, this.hour + 0.8);
    this.markSpotSeen();
    this.seedAmbient();
    this.say(`${spot.name}. ${spot.blurb}`, 4.5);
    this.checkQuests();
    this.save();
    this.emit('ui');
  }

  // ---- the cast ------------------------------------------------------------
  beginCharge() {
    if (this.screen !== 'play' || this.phase !== 'idle') return;
    this.phase = 'charging';
    this.charge = 0;
    this.chargeDir = 1;
  }

  releaseCast() {
    if (this.phase !== 'charging') return;
    const power = Math.max(0.12, this.charge) * this.rod.power;
    this.castX = Math.min(918, 330 + power * 560);
    this.phase = 'casting';
    this.castT = 0;
    this.castFrom = { x: 360, y: 150 };
    this.bobber = { x: this.castFrom.x, y: this.castFrom.y, dip: 0 };
    this.emit('cast');
  }

  splash(x, big = false) {
    this.ripples.push({ x, y: 338, r: 6, alpha: 0.85 });
    for (let i = 0; i < (big ? 26 : 12); i++) {
      this.particles.push({
        x, y: 336, vx: this.rng.range(-70, 70), vy: this.rng.range(-190, -40),
        life: this.rng.range(0.35, 0.8), size: this.rng.range(1.6, 3.6),
      });
    }
    this.emit('splash', big);
  }

  scheduleBite() {
    // Pick who is coming, then telegraph: nibbles first, then the real bite.
    const pool = poolFor(this.conditions(this.depthFrac));
    const entry = this.rng.weighted(pool);
    const fish = entry.fish;
    const kg = fish.minKg + Math.pow(this.rng.next(), 1.7) * (fish.maxKg - fish.minKg);
    this.incoming = {
      fish, kg, x: this.castX + this.rng.range(150, 260) * (this.rng.chance(0.5) ? 1 : -1),
      y: 336 + this.depthFrac * 420, arrive: 0,
    };
    const bold = fish.rarity >= 4 ? 0.7 : 1;
    this.waitTimer = this.rng.range(2.2, 5.2) * bold / (0.75 + this.rod.control * 0.25);
    const nibbleCount = this.rng.int(1, 3);
    this.nibbles = [];
    for (let i = 0; i < nibbleCount; i++) {
      this.nibbles.push(this.waitTimer * (0.3 + 0.55 * (i + this.rng.next()) / nibbleCount));
    }
    this.nibbles.sort((a, b) => a - b);
  }

  jig() {
    if (this.phase !== 'waiting') return;
    this.jigPulse = 1;
    this.ripples.push({ x: this.castX, y: 338, r: 4, alpha: 0.6 });
    if (this.waitTimer > 0.7) this.waitTimer -= 0.45; // working the lure draws it sooner
    this.emit('nibble');
  }

  strike() {
    if (this.phase === 'bite') {
      const total = this.biteWindow;
      const left = this.biteTimer / total;
      const perfect = left > 0.45 && left < 0.92;
      this.hookFish(perfect);
    } else if (this.phase === 'waiting') {
      // Struck at a nibble: the fish spooks and the cast is wasted.
      this.phase = 'idle';
      this.incoming = null;
      this.say('Too soon — that was only a nibble. Wait for the bobber to plunge!');
      this.emit('snap');
      this.advanceClock(0.12);
    }
  }

  hookFish(perfect) {
    const { fish, kg } = this.incoming;
    this.incoming = null;
    this.phase = 'fight';
    const strength = 0.55 + Math.pow(kg, 0.55) * 0.5 + fish.rarity * 0.09;
    this.hooked = {
      fish, kg, perfect,
      dist: 62 + this.castX / 22,
      stamina: 55 + strength * 46,
      maxStamina: 55 + strength * 46,
      tension: 0.35, strain: 0,
      surge: 0, surgeTimer: this.rng.range(1.6, 3.2), surgeLen: 0,
      dir: this.rng.chance(0.5) ? -1 : 1, dirTimer: this.rng.range(1.4, 2.8),
      x: this.castX, y: 336 + this.depthFrac * 420,
      jump: 0, jumpTimer: fish.fight === 'jumper' ? this.rng.range(1.2, 2.4) : 999,
      strength, reelClick: 0,
    };
    if (perfect) { this.stats.perfect++; this.say(`PERFECT STRIKE! A ${fish.name} is on!`); }
    else this.say(`Hooked! A ${fish.name} — hold to reel, ease off when it surges!`, 3.6);
    this.emit('strike', perfect);
    this.splash(this.castX, kg > 4);
  }

  landFish() {
    const { fish, kg, perfect } = this.hooked;
    this.hooked = null;
    this.phase = 'landed';
    const value = Math.max(2, Math.round(kg * fish.pricePerKg * (perfect ? 1.15 : 1)));
    this.basket.push({ fishId: fish.id, kg, value });
    const isNew = !this.dex[fish.id];
    const rec = this.dex[fish.id] || { count: 0, bestKg: 0 };
    rec.count++; rec.bestKg = Math.max(rec.bestKg, kg);
    this.dex[fish.id] = rec;
    this.stats.caught++;
    this.stats.species = Object.keys(this.dex).length;
    this.stats.bestKg = Math.max(this.stats.bestKg, kg);
    if (fish.rarity >= 4) this.stats.rare4++;
    if (fish.rarity >= 5) this.stats.rare5++;
    if (this.time === 'night') this.stats.nightCaught++;
    if (this.weather === 'rain') this.stats.rainCaught++;
    if (fish.fight === 'jumper') this.stats.jumpers++;
    this.streak++;
    this.stats.bestStreak = Math.max(this.stats.bestStreak, this.streak);
    this.dayCaught++; this.dayKg += kg;
    const xpGain = Math.round(6 + kg * 2.2 + fish.rarity * 7 + (perfect ? 6 : 0));
    this.gainXp(xpGain);
    this.landedCard = { fish, kg, value, perfect, isNew, xpGain, timer: 3.4 };
    this.log.unshift({
      text: `${fish.name} — ${kg.toFixed(2)} kg · ${value}c`,
      sub: `${this.spot.name} · ${TIME_NAMES[this.time]}${perfect ? ' · perfect strike' : ''}${isNew ? ' · NEW SPECIES' : ''}`,
      fishId: fish.id, kg,
    });
    this.log = this.log.slice(0, 14);
    this.unlockAchievements(fish);
    this.checkQuests();
    this.emit('fanfare', fish.rarity);
    this.splash(300, kg > 3);
    this.advanceClock(0.16);
    this.save();
  }

  escape(reason) {
    const fish = this.hooked?.fish;
    this.hooked = null;
    this.phase = 'idle';
    this.streak = 0;
    this.say(reason === 'snap'
      ? `The line snapped! The ${fish ? fish.name : 'fish'} keeps your lure. Ease off during a surge, or buy stronger line.`
      : `It threw the hook. Keep tension in the green — not slack, not maxed.`);
    this.emit('snap');
    this.advanceClock(0.14);
  }

  gainXp(n) {
    this.xp += n;
    while (this.xp >= this.level * 120) {
      this.xp -= this.level * 120;
      this.level++;
      const opened = SPOTS.filter((s) => s.unlockLevel === this.level).map((s) => s.name);
      this.say(`Level ${this.level}!${opened.length ? ' New water: ' + opened.join(', ') + '.' : ''}`, 4.5);
      this.emit('coin');
    }
  }

  checkQuests() {
    for (const q of QUESTS) {
      if (this.questsDone.has(q.id)) continue;
      if ((this.stats[q.stat] ?? 0) >= q.target) {
        this.questsDone.add(q.id);
        this.coins += q.reward;
        this.say(`Quest complete: ${q.name} (+${q.reward} coins)`, 4.2);
        this.emit('coin');
      }
    }
  }

  unlockAchievements(fish) {
    const add = (name) => { if (ACHIEVEMENTS.includes(name)) this.achievements.add(name); };
    add('First Splash');
    if (this.time === 'dawn') add('Dawn Patrol');
    if (this.time === 'dusk') add('Dusk Settler');
    if (this.weather === 'rain') add('Rain Dancer');
    if (this.weather === 'fog') add('Fog Walker');
    if (this.weather === 'wind') add('Wind Reader');
    if (this.season === 'winter') add('Ice Breaker');
    if (this.hooked?.perfect || this.landedCard?.perfect) add('Perfect Strike');
    const spotBadge = {
      pond: 'Pond Philosopher', marsh: 'Marsh Mystic', river: 'River Runner', lake: 'Lake Keeper',
      harbor: 'Harbor Regular', reef: 'Coral Guest', channel: 'Channel Crosser', tarn: 'Tarn Climber',
      mangrove: 'Mangrove Ghost', reservoir: 'Reservoir Sage',
    }[this.spot.kind];
    if (spotBadge) add(spotBadge);
    if (fish.rarity >= 4) add('Legend Chaser');
    if (this.stats.species >= 15) add('Species Hunter');
    if (this.basket.length >= 6) add('Basket Filler');
    if (this.time === 'night') add('Lantern Bearer');
  }

  sellBasket() {
    if (!this.basket.length) { this.say('The basket is empty — catch something first!'); return; }
    const value = this.basketValue();
    const kg = this.basketKg();
    const count = this.basket.length;
    this.coins += value;
    this.stats.earned += value;
    this.dayEarned += value;
    this.basket = [];
    this.log.unshift({ text: `Sold ${count} fish (${kg.toFixed(1)} kg) for ${value} coins`, sub: 'Market stall · the day was worth it', fishId: -1, kg: 0 });
    this.say(`Sold ${count} fish for ${value} coins. The stall keeper nods approvingly.`, 4);
    this.emit('coin');
    this.checkQuests();
    this.save();
  }

  buyOrEquip(family, index, items) {
    const item = items[index];
    if (this.owned[family].includes(index)) {
      this.equipped[family] = index;
      this.say(`Equipped: ${item.name}.`);
      this.emit('ui');
    } else if (this.coins >= item.price) {
      this.coins -= item.price;
      this.owned[family].push(index);
      this.equipped[family] = index;
      this.say(`Bought and equipped: ${item.name}.`);
      this.emit('coin');
    } else {
      this.say(`${item.name} costs ${item.price} coins — you have ${this.coins}. Sell fish or finish quests.`);
      return;
    }
    this.save();
  }

  advanceClock(hours) {
    if (this.mode === 'zen') return;
    this.hour += hours;
    if (this.hour >= 24) {
      this.hour -= 24;
      this.day++;
      this.weather = this.rng.pick(['clear', 'clear', 'rain', 'fog', 'wind']);
      if (this.day % 4 === 1) {
        const seasons = ['spring', 'summer', 'autumn', 'winter'];
        this.season = seasons[(seasons.indexOf(this.season) + 1) % 4];
      }
      this.summary = {
        day: this.day - 1, caught: this.dayCaught, kg: this.dayKg,
        earned: this.dayEarned, basketValue: this.basketValue(),
      };
      this.dayCaught = 0; this.dayKg = 0; this.dayEarned = 0;
      this.seedAmbient();
    }
  }

  // ---- per-frame update ------------------------------------------------------
  update(dt, input) {
    this.messageTimer = Math.max(0, this.messageTimer - dt);
    this.jigPulse = Math.max(0, this.jigPulse - dt * 3);
    for (const r of this.ripples) { r.r += dt * 46; r.alpha -= dt * 0.7; }
    this.ripples = this.ripples.filter((r) => r.alpha > 0);
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt; }
    this.particles = this.particles.filter((p) => p.life > 0 && p.y < 420);
    for (const a of this.ambient) {
      a.x += a.dir * a.speed * dt;
      a.phase += dt * 6;
      if (a.x > 935) a.dir = -1;
      if (a.x < 285) a.dir = 1;
    }
    if (this.screen !== 'play') return;
    if (this.mode === 'tournament' && this.tournamentLeft > 0) {
      this.tournamentLeft -= dt;
      if (this.tournamentLeft <= 0) {
        this.tournamentLeft = 0;
        const kg = this.basketKg();
        this.stats.bestTournamentKg = Math.max(this.stats.bestTournamentKg, kg);
        this.summary = { tournament: true, caught: this.basket.length, kg, earned: this.basketValue(), basketValue: this.basketValue() };
        this.checkQuests();
        this.save();
      }
    }
    if (this.mode !== 'zen') this.advanceClock(dt * 0.004); // a day in ~10 minutes

    if (this.phase === 'charging') {
      this.charge += this.chargeDir * dt * 1.15;
      if (this.charge > 1) { this.charge = 1; this.chargeDir = -1; }
      if (this.charge < 0) { this.charge = 0; this.chargeDir = 1; }
    } else if (this.phase === 'casting') {
      this.castT += dt * 1.7;
      const t = Math.min(1, this.castT);
      this.bobber.x = this.castFrom.x + (this.castX - this.castFrom.x) * t;
      this.bobber.y = this.castFrom.y + (336 - this.castFrom.y) * t - Math.sin(t * Math.PI) * 120;
      if (t >= 1) {
        this.phase = 'waiting';
        this.bobber.y = 336;
        this.lureY = 336;
        this.splash(this.castX);
        this.emit('plip');
        this.scheduleBite();
        this.say('Watch the bobber. Nibbles tease — strike when it plunges!', 3.4);
      }
    } else if (this.phase === 'waiting') {
      this.lureY += ((336 + this.depthFrac * 420) - this.lureY) * Math.min(1, dt * 1.6);
      this.bobber.dip = Math.max(0, this.bobber.dip - dt * 2.4);
      if (this.incoming) {
        const k = Math.min(1, dt * 0.85);
        this.incoming.x += (this.castX - this.incoming.x) * k;
        this.incoming.y += (this.lureY - this.incoming.y) * k;
      }
      this.waitTimer -= dt;
      while (this.nibbles.length && this.waitTimer <= this.nibbles[0]) {
        this.nibbles.shift();
        this.bobber.dip = 1;
        this.ripples.push({ x: this.castX, y: 338, r: 5, alpha: 0.8 });
        this.emit('nibble');
      }
      if (this.waitTimer <= 0) {
        this.phase = 'bite';
        const temper = this.incoming.fish.rarity >= 4 ? 0.8 : 1.05;
        this.biteWindow = temper * this.rod.control;
        this.biteTimer = this.biteWindow;
        this.bobber.dip = 2.2;
        this.splash(this.castX);
        this.emit('bite');
        this.say('NOW! Strike!', 1.2);
      }
    } else if (this.phase === 'bite') {
      this.bobber.dip = 2.2;
      this.biteTimer -= dt;
      if (this.biteTimer <= 0) {
        this.phase = 'idle';
        this.incoming = null;
        this.streak = 0;
        this.say('It felt the hook and spat the bait. Read the plunge, strike in the window.');
        this.advanceClock(0.1);
      }
    } else if (this.phase === 'fight') {
      this.updateFight(dt, input);
    } else if (this.phase === 'landed') {
      if (this.landedCard) {
        this.landedCard.timer -= dt;
        if (this.landedCard.timer <= 0) { this.landedCard = null; this.phase = 'idle'; }
      } else this.phase = 'idle';
    }
  }

  updateFight(dt, input) {
    const h = this.hooked;
    const reeling = input.reel;
    // Surge cycle: the fish telegraphs, then runs. Reeling through a surge
    // spikes strain; easing off lets it take line but keeps you safe.
    h.surgeTimer -= dt;
    if (h.surgeTimer <= 0 && h.surge <= 0) {
      h.surge = 1;
      h.surgeLen = this.rng.range(0.9, 1.7) * (h.fish.fight === 'runner' ? 1.35 : 1);
      h.dir = this.rng.chance(0.5) ? -1 : 1;
      this.emit('surge');
      this.say(h.fish.fight === 'diver' ? 'It dives! Ease off the reel!' : 'It surges! Ease off, then wind when it turns!', 1.6);
    }
    if (h.surge > 0) {
      h.surgeLen -= dt;
      if (h.surgeLen <= 0) { h.surge = 0; h.surgeTimer = this.rng.range(1.8, 3.6) / (0.6 + h.strength * 0.35); }
    }
    h.dirTimer -= dt;
    if (h.dirTimer <= 0) { h.dir = -h.dir; h.dirTimer = this.rng.range(1.3, 2.6); }
    const steering = input.steer === -h.dir; // lean against the run
    const tired = 1 - h.stamina / h.maxStamina;
    let tensionTarget = 0.22;
    if (reeling) tensionTarget += 0.42 * h.strength / (this.reel.drag * this.line.strength);
    if (h.surge > 0) tensionTarget += reeling ? 0.64 : 0.18;
    if (steering) tensionTarget -= 0.16;
    if (h.fish.fight === 'shaker') tensionTarget += Math.sin(performance.now() / 90) * 0.08;
    h.tension += (Math.max(0.02, tensionTarget) - h.tension) * Math.min(1, dt * 5);
    if (h.tension > 0.92) h.strain += dt * (h.tension - 0.85) * 5.2;
    else h.strain = Math.max(0, h.strain - dt * 0.35);
    if (h.strain > 1) { this.escape('snap'); return; }
    if (reeling) {
      const gain = dt * 15 * this.reel.speed * (0.45 + tired) * (h.surge > 0 ? 0.25 : 1);
      h.dist -= gain;
      h.stamina -= dt * (7 + h.tension * 9) * (steering ? 1.35 : 1);
      h.reelClick -= dt;
      if (h.reelClick <= 0) { h.reelClick = 0.09; this.emit('reelClick'); }
    } else {
      h.dist += dt * (h.surge > 0 ? 9.5 * h.strength : 2.2);
      h.stamina = Math.min(h.maxStamina, h.stamina + dt * 2.4);
      if (h.tension < 0.1) h.slack = (h.slack || 0) + dt; else h.slack = 0;
      if (h.slack > 2.6) { this.escape('hook'); return; }
    }
    h.dist = Math.max(0, Math.min(130, h.dist));
    if (h.dist >= 130) { this.escape('hook'); return; }
    // Fish position: distance maps across the water; divers go deep, jumpers leap.
    const targetX = 300 + h.dist * 4.9;
    let targetY = 430 + (1 - tired) * 190 + Math.sin(performance.now() / 420) * 16;
    if (h.fish.fight === 'diver' && h.surge > 0) targetY = 700;
    h.jumpTimer -= dt;
    if (h.jumpTimer <= 0 && h.jump <= 0) { h.jump = 1; this.splash(h.x, true); this.emit('splash', true); }
    if (h.jump > 0) {
      h.jump -= dt * 1.5;
      targetY = 336 - Math.sin(Math.max(0, h.jump) * Math.PI) * 120;
      if (h.jump <= 0) { h.jumpTimer = this.rng.range(1.6, 3); this.splash(h.x, true); }
    }
    h.x += (targetX - h.x) * Math.min(1, dt * 3.2);
    h.y += (targetY - h.y) * Math.min(1, dt * 3.2);
    if (h.dist <= 1.5) this.landFish();
  }

  // ---- persistence -----------------------------------------------------------
  save() {
    if (this.shotMode) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        coins: this.coins, xp: this.xp, level: this.level, owned: this.owned,
        equipped: this.equipped, dex: this.dex, stats: this.stats,
        spotsSeen: [...this.spotsSeen], questsDone: [...this.questsDone],
        achievements: [...this.achievements], day: this.day, season: this.season,
      }));
    } catch { /* private mode: play on without saving */ }
  }

  load() {
    // A save is untrusted input (old versions, hand edits, partial writes):
    // every field is type-checked and clamped, so a damaged save can never
    // throw at boot or leave a gear getter undefined.
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      if (!s || typeof s !== 'object' || Array.isArray(s)) return;
      const num = (v, fallback, min, max) =>
        (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback);
      const int = (v, fallback, min, max) => Math.floor(num(v, fallback, min, max));
      const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
      this.coins = int(s.coins, this.coins, 0, 999999999);
      this.xp = int(s.xp, 0, 0, 1000000);
      this.level = int(s.level, 1, 1, 99);
      this.day = int(s.day, 1, 1, 9999);
      this.season = ['spring', 'summer', 'autumn', 'winter'].includes(s.season) ? s.season : 'spring';
      // Gear: owned lists keep only real indices (starter always owned);
      // equipped clamps into the catalogue and is added to owned if needed.
      const families = { rod: RODS, reel: REELS, line: LINES, lure: LURES, bait: BAITS };
      const savedOwned = plain(s.owned);
      const savedEquipped = plain(s.equipped);
      for (const [family, items] of Object.entries(families)) {
        const list = Array.isArray(savedOwned[family]) ? savedOwned[family] : [];
        const owned = [...new Set(list.filter((i) => Number.isInteger(i) && i >= 0 && i < items.length))];
        if (!owned.includes(0)) owned.unshift(0);
        const equipped = int(savedEquipped[family], 0, 0, items.length - 1);
        if (!owned.includes(equipped)) owned.push(equipped);
        this.owned[family] = owned.sort((a, b) => a - b);
        this.equipped[family] = equipped;
      }
      // Logbook: only real species with sane counters.
      this.dex = {};
      for (const [key, rec] of Object.entries(plain(s.dex))) {
        const id = Number(key);
        if (!Number.isInteger(id) || id < 0 || id >= FISH.length || !rec || typeof rec !== 'object') continue;
        this.dex[id] = { count: int(rec.count, 0, 0, 1000000), bestKg: num(rec.bestKg, 0, 0, 10000) };
      }
      // Stats: known keys only, finite and non-negative.
      const savedStats = plain(s.stats);
      for (const key of Object.keys(this.stats)) {
        this.stats[key] = num(savedStats[key], this.stats[key], 0, 1000000000);
      }
      this.stats.species = Object.keys(this.dex).length;
      const seen = (Array.isArray(s.spotsSeen) ? s.spotsSeen : [])
        .filter((i) => Number.isInteger(i) && i >= 0 && i < SPOTS.length);
      this.spotsSeen = new Set(seen.length ? seen : [0]);
      this.stats.spotsVisited = this.spotsSeen.size;
      const questIds = new Set(QUESTS.map((q) => q.id));
      this.questsDone = new Set((Array.isArray(s.questsDone) ? s.questsDone : []).filter((id) => questIds.has(id)));
      this.achievements = new Set((Array.isArray(s.achievements) ? s.achievements : [])
        .filter((name) => ACHIEVEMENTS.includes(name)));
    } catch { /* corrupted save: start fresh */ }
  }
}

export { FISH, SPOTS, QUESTS, ACHIEVEMENTS };
