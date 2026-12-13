// Entry point: canvas, input, the render loop, and the screenshot scenes.
// Keyboard and mouse both play the whole game; sound starts on first input.
import { Game } from './game.js';
import { FISH } from './data-fish.js';
import { SPOTS } from './data-places.js';
import { drawSky, drawWater, drawAngler, drawWeather, W, H, PANEL_X, WATER_Y } from './scene.js';
import { drawFish, fishLengthPx } from './fish-art.js';
import { drawPanel, drawHud, drawTitle, drawLandedCard, drawSummary } from './ui.js';
import { SoundBank } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed')) || undefined;
const game = new Game({ shotMode: !!shot, seed });
const sound = new SoundBank();
const input = { reel: false, steer: 0 };
const mouse = { x: -99, y: -99 };
let buttons = [];
let rodTip = { tipX: 380, tipY: 150 };
let lastTime = performance.now();
let elapsed = 0;

function presetBasket(rows) {
  game.basket = rows.map(([id, kg]) => ({
    fishId: id, kg, value: Math.round(kg * FISH[id].pricePerKg),
  }));
  game.log = rows.slice().reverse().map(([id, kg]) => ({
    text: `${FISH[id].name} — ${kg.toFixed(2)} kg · ${Math.round(kg * FISH[id].pricePerKg)}c`,
    sub: `${game.spot.name} · dusk`, fishId: id, kg,
  }));
  for (const [id, kg] of rows) game.dex[id] = { count: 2, bestKg: kg };
  game.stats.species = Object.keys(game.dex).length;
  game.dayCaught = rows.length;
  game.dayKg = rows.reduce((s, r) => s + r[1], 0);
}

function setupShot(name) {
  game.coins = 1840;
  game.level = 7;
  game.xp = 420;
  game.owned = { rod: [0, 1, 2, 3], reel: [0, 1, 2], line: [0, 1, 2], lure: [0, 1, 2, 3, 4], bait: [0, 1, 2, 3, 4, 5] };
  game.equipped = { rod: 3, reel: 2, line: 2, lure: 3, bait: 5 };
  if (name === 'title') {
    game.screen = 'title';
    game.spot = SPOTS[0];
    game.hour = 7.6; game.weather = 'clear'; game.season = 'spring';
    presetBasket([[0, 0.9], [4, 3.4]]);
    game.seedAmbient();
  } else if (name === 'cover') {
    game.screen = 'play'; game.mode = 'day'; game.tab = 'log';
    game.spot = SPOTS[4]; game.hour = 18.1; game.weather = 'clear'; game.season = 'summer';
    presetBasket([[16, 1.2], [18, 4.6], [19, 3.1], [60, 2.4]]);
    const fish = FISH[22]; // Reef Snapper on the line
    game.phase = 'fight';
    game.castX = 690; game.depthFrac = 0.55;
    game.hooked = {
      fish, kg: 4.8, perfect: true, dist: 38, stamina: 62, maxStamina: 110,
      tension: 0.66, strain: 0.18, surge: 0, surgeTimer: 99, surgeLen: 0,
      dir: 1, dirTimer: 99, x: 660, y: 520, jump: 0, jumpTimer: 999, strength: 1.4, reelClick: 0,
    };
    game.say('Perfect strike! Keep the tension in the green.', 99);
    game.seedAmbient();
  } else if (name === 'shop') {
    game.screen = 'play'; game.mode = 'day'; game.tab = 'shop'; game.shopFamily = 'rod';
    game.spot = SPOTS[5]; game.hour = 11.4; game.weather = 'clear'; game.season = 'summer';
    game.coins = 3260;
    presetBasket([[20, 1.8], [21, 0.2], [23, 7.5]]);
    game.phase = 'waiting';
    game.castX = 620; game.depthFrac = 0.5;
    game.bobber = { x: 620, y: WATER_Y, dip: 1 };
    game.lureY = WATER_Y + 0.5 * 420;
    game.incoming = { fish: FISH[22], kg: 3.9, x: 700, y: game.lureY + 8, arrive: 0 };
    game.waitTimer = 99; game.nibbles = [];
    game.say('A nibble… wait for the plunge.', 99);
    game.seedAmbient();
  } else if (name === 'book') {
    game.screen = 'play'; game.mode = 'day'; game.tab = 'book';
    game.spot = SPOTS[9]; game.hour = 21.6; game.weather = 'fog'; game.season = 'autumn';
    presetBasket([[35, 2.8], [15, 3.2]]);
    for (let i = 0; i < 41; i++) game.dex[i] = { count: 1 + (i % 4), bestKg: FISH[i].minKg * 2 };
    game.stats.species = Object.keys(game.dex).length;
    game.stats.caught = 86; game.stats.bestKg = 14.2; game.stats.earned = 8420;
    game.stats.perfect = 11; game.stats.bestStreak = 7; game.stats.spotsVisited = 8;
    game.achievements = new Set(['First Splash', 'Dawn Patrol', 'Rain Dancer', 'Perfect Strike', 'Species Hunter', 'Lantern Bearer', 'Harbor Regular', 'Basket Filler']);
    game.questsDone = new Set(['q-first', 'q-ten', 'q-fifty', 'q-dex10', 'q-dex25', 'q-big5']);
    game.phase = 'waiting';
    game.castX = 600; game.depthFrac = 0.72;
    game.bobber = { x: 600, y: WATER_Y, dip: 0 };
    game.lureY = WATER_Y + 0.72 * 420;
    game.incoming = { fish: FISH[26], kg: 0.5, x: 688, y: game.lureY, arrive: 0 };
    game.waitTimer = 99; game.nibbles = [];
    game.say('Lanternfish glow below. Night water, patient hands.', 99);
    game.seedAmbient();
  }
}
if (shot) {
  setupShot(shot);
  // Screenshot scenes render edge to edge at the game's native size.
  document.querySelector('.stage').style.padding = '0';
  document.querySelector('.hint').style.display = 'none';
  canvas.style.width = '1280px';
  canvas.style.height = '800px';
  canvas.style.border = 'none';
  canvas.style.borderRadius = '0';
  canvas.style.boxShadow = 'none';
}

function drainEvents() {
  for (const [name, arg] of game.events) {
    if (sound[name]) sound[name](arg);
  }
  game.events.length = 0;
}

function drawLine(toX, toY, tension) {
  const sag = 90 * (1 - Math.min(1, tension)) + 8;
  ctx.strokeStyle = tension > 0.9 ? 'rgba(255,120,90,0.95)' : 'rgba(250,250,240,0.9)';
  ctx.lineWidth = tension > 0.75 ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(rodTip.tipX, rodTip.tipY);
  ctx.quadraticCurveTo((rodTip.tipX + toX) / 2, Math.max(rodTip.tipY, toY) + sag, toX, toY);
  ctx.stroke();
}

function drawBobber(x, y, dip) {
  const bobY = y + Math.sin(elapsed * 2.6) * 2.5 + dip * 7;
  ctx.fillStyle = '#fdf6dc';
  ctx.beginPath(); ctx.arc(x, bobY, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d94f30';
  ctx.beginPath(); ctx.arc(x, bobY, 9, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = 'rgba(30,50,60,0.6)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(x, bobY, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#2c3e4c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, bobY - 8); ctx.lineTo(x, bobY - 22); ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(x, bobY - 24, 4, 0, Math.PI * 2); ctx.fill();
  return bobY;
}

function render() {
  buttons = [];
  drawSky(ctx, game.spot, game.time, game.weather, elapsed);
  drawWater(ctx, game.spot, game.time, game.weather, game.season, elapsed);
  // Ambient fish: the water is alive before you cast.
  for (const a of game.ambient) {
    drawFish(ctx, a.fish, a.x, a.y + Math.sin(elapsed * 1.8 + a.phase) * 7,
      Math.min(92, fishLengthPx(a.kg)), a.dir, { wag: elapsed * 7 + a.phase, alpha: 0.82 });
  }
  const bend = game.phase === 'fight' ? game.hooked.tension * 0.95
    : game.phase === 'charging' ? 0.35 + game.charge * 0.3
    : game.phase === 'bite' ? 0.55 : 0.12;
  const swing = game.phase === 'charging' ? -game.charge * 0.55
    : game.phase === 'casting' ? 0.75 - game.castT * 0.8 : 0;
  rodTip = drawAngler(ctx, game.spot, game.time, elapsed, bend, swing, game.basket.length);

  if (game.screen === 'play') {
    if (game.phase === 'casting') {
      drawLine(game.bobber.x, game.bobber.y, 0.25);
      drawBobber(game.bobber.x, game.bobber.y, 0);
    } else if (game.phase === 'waiting' || game.phase === 'bite') {
      const bobY = drawBobber(game.castX, WATER_Y, game.bobber.dip);
      drawLine(game.castX, bobY - 20, game.phase === 'bite' ? 0.8 : 0.3);
      // Line down to the lure, and the lure itself with its bait.
      ctx.strokeStyle = 'rgba(250,250,240,0.55)';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(game.castX, bobY); ctx.lineTo(game.castX, game.lureY); ctx.stroke();
      const jig = game.jigPulse * 14;
      ctx.fillStyle = '#e8b13c';
      ctx.beginPath(); ctx.ellipse(game.castX, game.lureY - jig, 7, 12, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a94a0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(game.castX + 4, game.lureY - jig + 12, 6, 0.4, 4.4); ctx.stroke();
      if (game.incoming) {
        const inc = game.incoming;
        const dir = inc.x > game.castX ? -1 : 1;
        drawFish(ctx, inc.fish, inc.x, inc.y, fishLengthPx(inc.kg), dir, { wag: elapsed * 8 });
      }
      if (game.phase === 'bite') {
        ctx.fillStyle = '#ffd76a';
        ctx.font = '700 44px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', game.castX, WATER_Y - 52 - Math.sin(elapsed * 14) * 5);
        ctx.textAlign = 'left';
      }
    } else if (game.phase === 'fight' && game.hooked) {
      const h = game.hooked;
      const len = fishLengthPx(h.kg);
      const tilt = h.jump > 0 ? (h.dir > 0 ? -0.5 : 0.5) : Math.sin(elapsed * 5) * 0.12;
      drawFish(ctx, h.fish, h.x, h.y, len, h.dir > 0 ? 1 : -1,
        { wag: elapsed * 13, tilt });
      // The line ends at the mouth: head side (dir), rotated with the fish,
      // drawn over the body so the hook point reads at a glance.
      const mouthLocal = len * 0.52;
      const mouthX = h.x + h.dir * mouthLocal * Math.cos(tilt);
      const mouthY = h.y + mouthLocal * Math.sin(tilt) + len * 0.02;
      drawLine(mouthX, mouthY, h.tension);
      ctx.fillStyle = '#e8eef2';
      ctx.strokeStyle = 'rgba(30,50,60,0.7)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(mouthX, mouthY, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (game.phase === 'landed' && game.landedCard) {
      // The catch hangs from the line beside the angler, dripping.
      const card = game.landedCard;
      const hx = 330, hy = 300 + Math.sin(elapsed * 3) * 5;
      drawLine(hx, hy - fishLengthPx(card.kg) * 0.2, 0.85);
      drawFish(ctx, card.fish, hx, hy, fishLengthPx(card.kg), 1, { wag: elapsed * 9, tilt: 0.9 });
    } else if (game.phase === 'idle' || game.phase === 'charging') {
      // Line rests from rod tip to the water near the bank.
      drawLine(352, WATER_Y - 4, 0.12);
      drawBobber(352, WATER_Y, 0);
      // Aim marker showing where a full cast lands.
      if (game.phase === 'charging') {
        const tx = Math.min(918, 330 + Math.max(0.12, game.charge) * game.rod.power * 560);
        ctx.strokeStyle = 'rgba(255,215,106,0.9)';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(tx, WATER_Y + 4, 30, 9, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(tx, WATER_Y - 26); ctx.lineTo(tx, WATER_Y - 8); ctx.stroke();
      }
    }
  }
  // Ripples and splash particles.
  for (const r of game.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.alpha)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(235,250,255,0.9)';
  for (const p of game.particles) {
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  drawWeather(ctx, game.weather, game.time, elapsed);
  drawPanel(ctx, game, buttons, mouse);
  if (game.screen === 'title') drawTitle(ctx, game, buttons, mouse);
  else {
    drawHud(ctx, game, elapsed);
    drawLandedCard(ctx, game, elapsed);
    drawSummary(ctx, game, buttons);
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  elapsed += dt;
  if (!shot) {
    game.update(dt, input);
    sound.music(dt, game.time);
  } else {
    // Screenshot scenes hold still except for water and wag.
    for (const a of game.ambient) a.phase += dt * 6;
  }
  drainEvents();
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- input -----------------------------------------------------------------
function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}
function pressAction() {
  sound.ensure();
  if (game.summary) { game.summary = null; return; }
  if (game.screen !== 'play') return;
  if (game.phase === 'idle') game.beginCharge();
  else if (game.phase === 'waiting' || game.phase === 'bite') game.strike();
  else if (game.phase === 'fight') input.reel = true;
  else if (game.phase === 'landed' && game.landedCard) game.landedCard.timer = Math.min(game.landedCard.timer, 0.05);
}
function releaseAction() {
  if (game.phase === 'charging') game.releaseCast();
  input.reel = false;
}
canvas.addEventListener('pointermove', (e) => { const p = canvasPos(e); mouse.x = p.x; mouse.y = p.y; });
canvas.addEventListener('pointerdown', (e) => {
  const p = canvasPos(e);
  mouse.x = p.x; mouse.y = p.y;
  sound.ensure();
  const hit = [...buttons].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) { hit.action(); drainEvents(); return; }
  if (p.x < PANEL_X) pressAction();
});
window.addEventListener('pointerup', releaseAction);

const keysDown = new Set();
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  keysDown.add(key);
  sound.ensure();
  if (key === ' ' || key === 'enter') { e.preventDefault(); pressAction(); }
  else if (key === 'a' || key === 'arrowleft') input.steer = -1;
  else if (key === 'd' || key === 'arrowright') input.steer = 1;
  else if (key === 'q' || key === 'arrowup') { game.depthFrac = Math.max(0.05, game.depthFrac - 0.08); }
  else if (key === 'e' || key === 'arrowdown') { game.depthFrac = Math.min(1, game.depthFrac + 0.08); }
  else if (key === 'w') game.jig();
  else if (key === 'm') { const muted = sound.toggleMute(); game.say(muted ? 'Sound off.' : 'Sound on.'); }
  else if (['1', '2', '3', '4'].includes(key)) game.tab = ['log', 'shop', 'spots', 'book'][Number(key) - 1];
});
window.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  keysDown.delete(key);
  if (key === ' ' || key === 'enter') { e.preventDefault(); releaseAction(); }
  if ((key === 'a' || key === 'arrowleft') && input.steer === -1) input.steer = keysDown.has('d') ? 1 : 0;
  if ((key === 'd' || key === 'arrowright') && input.steer === 1) input.steer = keysDown.has('a') ? -1 : 0;
});
