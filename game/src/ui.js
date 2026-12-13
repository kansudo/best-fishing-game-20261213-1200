// Interface: the logbook panel that never covers the water (catch log, shop,
// spots, species book), the heads-up prompts, title and summary cards.
import { FISH } from './data-fish.js';
import { SPOTS, GEAR_FAMILIES, QUESTS, ACHIEVEMENTS, MODES } from './data-places.js';
import { PANEL_X, W, H } from './scene.js';
import { drawFish } from './fish-art.js';
import { TIME_NAMES } from './game.js';

const INK = '#21323a';
const PAPER = '#f6efdc';
const PAPER_DARK = '#e9dcbc';
const BRASS = '#b8862e';
const TEAL = '#17473e';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function button(ctx, buttons, x, y, w, h, label, action, opts = {}) {
  const hover = opts.hover;
  ctx.fillStyle = opts.primary ? '#c96a2e' : hover ? '#fff8e6' : PAPER;
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = opts.primary ? '#8a4416' : BRASS;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = opts.primary ? '#fff6e8' : INK;
  ctx.font = `${opts.bold ? '700 ' : '600 '}${opts.size || 15}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  // Restore the panel's default alignment: leaking 'center' here once
  // shifted every following log/quest/footer line half a width left.
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  buttons.push({ x, y, w, h, action });
}

export function drawPanel(ctx, game, buttons, mouse) {
  const x = PANEL_X;
  const grad = ctx.createLinearGradient(x, 0, W, 0);
  grad.addColorStop(0, '#efe3c4'); grad.addColorStop(1, '#e2d0a6');
  ctx.fillStyle = grad;
  ctx.fillRect(x, 0, W - x, H);
  ctx.fillStyle = TEAL;
  ctx.fillRect(x, 0, 5, H);
  // Header: coins, level, basket — the day's worth, always visible.
  ctx.fillStyle = TEAL;
  ctx.fillRect(x + 5, 0, W - x - 5, 86);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd76a';
  ctx.font = '700 25px Georgia, serif';
  ctx.fillText(`${game.coins} coins`, x + 22, 36);
  ctx.fillStyle = '#eaf2e4';
  ctx.font = '600 15px Georgia, serif';
  ctx.fillText(`Level ${game.level} · Day ${game.day} · ${game.season}`, x + 22, 60);
  ctx.fillStyle = '#bfe0d2';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`Basket: ${game.basket.length} fish · ${game.basketKg().toFixed(1)} kg · ${game.basketValue()}c`, x + 22, 79);
  // XP bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, x + 218, 22, 92, 9, 4); ctx.fill();
  ctx.fillStyle = '#ffd76a';
  roundRect(ctx, x + 218, 22, 92 * Math.min(1, game.xp / (game.level * 120)), 9, 4); ctx.fill();
  // Tabs.
  const tabs = [['log', 'Catch Log'], ['shop', 'Shop'], ['spots', 'Spots'], ['book', 'Logbook']];
  tabs.forEach(([id, label], i) => {
    const tx = x + 16 + i * 79;
    const active = game.tab === id;
    ctx.fillStyle = active ? PAPER : 'rgba(246,239,220,0.55)';
    roundRect(ctx, tx, 96, 74, 34, 8); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = active ? 2 : 1; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = `${active ? '700' : '600'} 13.5px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(label, tx + 37, 118);
    buttons.push({ x: tx, y: 96, w: 74, h: 34, action: () => { game.tab = id; game.emit('ui'); } });
  });
  ctx.textAlign = 'left';
  if (game.tab === 'log') drawLogTab(ctx, game, buttons, mouse);
  else if (game.tab === 'shop') drawShopTab(ctx, game, buttons, mouse);
  else if (game.tab === 'spots') drawSpotsTab(ctx, game, buttons, mouse);
  else drawBookTab(ctx, game, buttons, mouse);
  // Footer controls reminder.
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(33,50,58,0.72)';
  ctx.font = '12.5px Georgia, serif';
  ctx.fillText('SPACE cast / strike / reel · A D steer · Q E depth', x + 18, H - 34);
  ctx.fillText('W jig the lure · M mute · 1-4 tabs', x + 18, H - 16);
}

function drawLogTab(ctx, game, buttons, mouse) {
  const x = PANEL_X;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = INK;
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('Today\u2019s catch', x + 20, 162);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = 'rgba(33,50,58,0.8)';
  ctx.fillText(`${game.dayCaught} landed today · ${game.dayKg.toFixed(1)} kg · earned ${game.dayEarned}c`, x + 20, 184);
  const sellHover = mouse.x > x + 20 && mouse.x < x + 314 && mouse.y > 196 && mouse.y < 240;
  button(ctx, buttons, x + 20, 196, 294, 44,
    game.basket.length ? `Sell basket — ${game.basketValue()} coins` : 'Sell basket (empty)',
    () => game.sellBasket(), { primary: game.basket.length > 0, hover: sellHover, size: 16, bold: true });
  // Basket contents with little fish portraits.
  let y = 262;
  if (game.basket.length) {
    ctx.fillStyle = INK;
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText('In the basket:', x + 20, y);
    y += 8;
    for (const b of game.basket.slice(-4)) {
      const fish = FISH[b.fishId];
      drawFish(ctx, fish, x + 56, y + 16, 42, 1, { wag: 1 });
      ctx.fillStyle = INK;
      ctx.font = '600 14px Georgia, serif';
      ctx.fillText(fish.name, x + 98, y + 12);
      ctx.font = '13px Georgia, serif';
      ctx.fillStyle = 'rgba(33,50,58,0.75)';
      ctx.fillText(`${b.kg.toFixed(2)} kg · ${b.value}c`, x + 98, y + 29);
      y += 38;
    }
    y += 6;
  }
  ctx.fillStyle = INK;
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('Catch log', x + 20, y + 6);
  y += 16;
  if (!game.log.length) {
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillStyle = 'rgba(33,50,58,0.7)';
    ctx.fillText('Nothing yet. The water is waiting…', x + 20, y + 20);
  }
  for (const row of game.log) {
    if (y > H - 196) break;
    if (row.fishId >= 0) drawFish(ctx, FISH[row.fishId], x + 50, y + 15, 38, 1, { wag: 2 });
    else {
      ctx.fillStyle = BRASS;
      ctx.font = '700 20px Georgia, serif';
      ctx.fillText('¢', x + 36, y + 22);
    }
    ctx.fillStyle = INK;
    ctx.font = '600 13.5px Georgia, serif';
    ctx.fillText(row.text, x + 86, y + 12);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = 'rgba(33,50,58,0.68)';
    ctx.fillText(row.sub, x + 86, y + 28);
    y += 40;
  }
  // Next quest, pinned near the bottom.
  const next = QUESTS.find((q) => !game.questsDone.has(q.id));
  if (next) {
    const have = Math.min(next.target, Math.floor(game.stats[next.stat] ?? 0));
    ctx.fillStyle = 'rgba(23,71,62,0.12)';
    roundRect(ctx, x + 16, H - 112, 302, 58, 10); ctx.fill();
    ctx.fillStyle = TEAL;
    ctx.font = '700 14px Georgia, serif';
    ctx.fillText(`Quest: ${next.name}  (+${next.reward}c)`, x + 28, H - 88, 278);
    ctx.font = '13px Georgia, serif';
    ctx.fillText(`${next.goal} — ${have}/${next.target}`, x + 28, H - 68, 278);
  }
}

function drawShopTab(ctx, game, buttons, mouse) {
  const x = PANEL_X;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = INK;
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('Tackle shop', x + 20, 162);
  GEAR_FAMILIES.forEach((fam, i) => {
    const tx = x + 16 + i * 61;
    const active = game.shopFamily === fam.key;
    ctx.fillStyle = active ? TEAL : 'rgba(246,239,220,0.6)';
    roundRect(ctx, tx, 174, 57, 30, 8); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = active ? '#f6efdc' : INK;
    ctx.font = '600 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(fam.label, tx + 28, 194);
    buttons.push({ x: tx, y: 174, w: 57, h: 30, action: () => { game.shopFamily = fam.key; game.emit('ui'); } });
  });
  ctx.textAlign = 'left';
  const fam = GEAR_FAMILIES.find((f) => f.key === game.shopFamily);
  let y = 216;
  fam.items.forEach((item, i) => {
    const owned = game.owned[fam.key].includes(i);
    const equipped = game.equipped[fam.key] === i;
    const afford = game.coins >= item.price;
    const hover = mouse.x > x + 14 && mouse.x < x + 320 && mouse.y > y && mouse.y < y + 42;
    ctx.fillStyle = equipped ? 'rgba(23,71,62,0.18)' : hover ? '#fff8e6' : 'rgba(255,252,240,0.65)';
    roundRect(ctx, x + 14, y, 306, 42, 9); ctx.fill();
    ctx.strokeStyle = equipped ? TEAL : 'rgba(184,134,46,0.55)';
    ctx.lineWidth = equipped ? 2 : 1; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '700 14.5px Georgia, serif';
    ctx.fillText(item.name, x + 26, y + 18);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = 'rgba(33,50,58,0.72)';
    ctx.fillText(item.blurb, x + 26, y + 34);
    ctx.textAlign = 'right';
    ctx.font = '700 14px Georgia, serif';
    ctx.fillStyle = equipped ? TEAL : owned ? BRASS : afford ? '#8a4416' : 'rgba(33,50,58,0.45)';
    ctx.fillText(equipped ? 'EQUIPPED' : owned ? 'equip' : `${item.price}c`, x + 308, y + 26);
    ctx.textAlign = 'left';
    buttons.push({ x: x + 14, y, w: 306, h: 42, action: () => game.buyOrEquip(fam.key, i, fam.items) });
    y += 46;
  });
}

function drawSpotsTab(ctx, game, buttons, mouse) {
  const x = PANEL_X;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = INK;
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('Fishing spots', x + 20, 162);
  let y = 176;
  for (const spot of SPOTS) {
    const here = game.spot.id === spot.id;
    const locked = game.level < spot.unlockLevel;
    const hover = mouse.x > x + 14 && mouse.x < x + 320 && mouse.y > y && mouse.y < y + 50;
    ctx.fillStyle = here ? 'rgba(23,71,62,0.18)' : hover ? '#fff8e6' : 'rgba(255,252,240,0.65)';
    roundRect(ctx, x + 14, y, 306, 50, 9); ctx.fill();
    ctx.strokeStyle = here ? TEAL : 'rgba(184,134,46,0.55)';
    ctx.lineWidth = here ? 2 : 1; ctx.stroke();
    // Mini sky/water swatch.
    const g = ctx.createLinearGradient(0, y + 7, 0, y + 43);
    g.addColorStop(0, spot.sky[0]); g.addColorStop(0.45, spot.sky[1]);
    g.addColorStop(0.5, spot.water[0]); g.addColorStop(1, spot.water[1]);
    ctx.fillStyle = g;
    roundRect(ctx, x + 24, y + 7, 46, 36, 6); ctx.fill();
    ctx.fillStyle = locked ? 'rgba(33,50,58,0.5)' : INK;
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(spot.name, x + 82, y + 21);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = 'rgba(33,50,58,0.72)';
    ctx.fillText(locked ? `Opens at level ${spot.unlockLevel}` : here ? 'You are here' : `Boat ${spot.travelCost}c · depth ${spot.depth} m`, x + 82, y + 38);
    buttons.push({ x: x + 14, y, w: 306, h: 50, action: () => game.travel(spot) });
    y += 55;
  }
}

function drawBookTab(ctx, game, buttons) {
  const x = PANEL_X;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = INK;
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText(`Species logbook — ${game.stats.species}/${FISH.length}`, x + 20, 162);
  // 64 species as a portrait grid; unseen ones are silhouettes.
  const cell = 37;
  FISH.forEach((fish, i) => {
    const cx = x + 22 + (i % 8) * cell;
    const cy = 178 + Math.floor(i / 8) * cell;
    const seen = game.dex[fish.id];
    ctx.fillStyle = seen ? 'rgba(255,252,240,0.8)' : 'rgba(33,50,58,0.10)';
    roundRect(ctx, cx - 2, cy - 2, cell - 3, cell - 3, 7); ctx.fill();
    if (seen) drawFish(ctx, fish, cx + cell / 2 - 1, cy + cell / 2 - 2, 21, 1, { wag: 1 });
    else {
      ctx.fillStyle = 'rgba(33,50,58,0.4)';
      ctx.font = '700 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', cx + cell / 2 - 2, cy + cell / 2 + 4);
      ctx.textAlign = 'left';
    }
    if (fish.rarity >= 4) {
      ctx.fillStyle = '#c96a2e';
      ctx.beginPath(); ctx.arc(cx + cell - 9, cy + 4, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  });
  let y = 178 + 8 * cell + 26;
  ctx.fillStyle = INK;
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText(`Quests done ${game.questsDone.size}/${QUESTS.length} · Badges ${game.achievements.size}/${ACHIEVEMENTS.length}`, x + 20, y);
  y += 22;
  ctx.font = '13.5px Georgia, serif';
  ctx.fillStyle = 'rgba(33,50,58,0.85)';
  const s = game.stats;
  const lines = [
    `Lifetime: ${s.caught} fish · best ${s.bestKg.toFixed(1)} kg · earned ${s.earned}c`,
    `Perfect strikes ${s.perfect} · best streak ${s.bestStreak} · spots fished ${s.spotsVisited}/10`,
    `Gear: ${game.rod.name} · ${game.reel.name} · ${game.line.name}`,
    `Tackle: ${game.lure.name} + ${game.bait.name}`,
  ];
  for (const line of lines) { ctx.fillText(line, x + 20, y); y += 20; }
  y += 4;
  ctx.font = '700 14px Georgia, serif';
  ctx.fillStyle = TEAL;
  ctx.fillText('Badges earned:', x + 20, y); y += 19;
  ctx.font = '12.5px Georgia, serif';
  ctx.fillStyle = 'rgba(33,50,58,0.8)';
  const badges = [...game.achievements];
  if (!badges.length) ctx.fillText('None yet — land a fish!', x + 20, y);
  for (let i = 0; i < badges.length && y < H - 60; i += 2) {
    ctx.fillText('★ ' + badges[i] + (badges[i + 1] ? '   ★ ' + badges[i + 1] : ''), x + 20, y);
    y += 18;
  }
}

// Heads-up over the water: where/when, the one-line instruction, meters.
export function drawHud(ctx, game, t) {
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  // Spot / time / weather plate.
  ctx.fillStyle = 'rgba(16,38,44,0.62)';
  roundRect(ctx, 16, 14, 430, 58, 12); ctx.fill();
  ctx.fillStyle = '#fdf6dc';
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText(game.spot.name, 32, 41);
  ctx.font = '14.5px Georgia, serif';
  ctx.fillStyle = '#cfe4da';
  const clock = `${String(Math.floor(game.hour)).padStart(2, '0')}:${String(Math.floor((game.hour % 1) * 60)).padStart(2, '0')}`;
  ctx.fillText(`${TIME_NAMES[game.time]} ${clock} · ${game.weather} · ${game.season} · depth ${Math.round(game.depthFrac * game.spot.depth)} m`, 32, 63);
  if (game.mode === 'tournament') {
    const left = Math.max(0, game.tournamentLeft);
    ctx.fillStyle = left < 20 ? '#ff9a7a' : '#ffd76a';
    ctx.font = '700 24px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`, PANEL_X - 22, 44);
    ctx.font = '13px Georgia, serif';
    ctx.fillText('tournament', PANEL_X - 22, 64);
    ctx.textAlign = 'left';
  }
  // The big readable instruction for the current phase.
  const prompt = {
    idle: 'Hold SPACE to charge your cast',
    charging: 'Release to throw!',
    casting: '',
    waiting: 'Watch the bobber… nibbles tease, the plunge means strike',
    bite: 'STRIKE! SPACE!',
    fight: game.hooked?.surge > 0 ? 'SURGE — ease off the reel!' : 'Hold SPACE to reel · A / D steer against the run',
    landed: '',
  }[game.phase];
  if (prompt) {
    ctx.font = '700 25px Georgia, serif';
    const wdt = ctx.measureText(prompt).width + 44;
    const px = (PANEL_X - wdt) / 2;
    ctx.fillStyle = game.phase === 'bite' ? 'rgba(201,106,46,0.92)' : 'rgba(16,38,44,0.66)';
    roundRect(ctx, px, 84, wdt, 46, 12); ctx.fill();
    ctx.fillStyle = '#fff6e8';
    ctx.textAlign = 'center';
    ctx.fillText(prompt, PANEL_X / 2, 115);
    ctx.textAlign = 'left';
  }
  if (game.message && game.messageTimer > 0 && game.phase !== 'bite') {
    ctx.font = '600 17px Georgia, serif';
    const wdt = Math.min(PANEL_X - 60, ctx.measureText(game.message).width + 40);
    ctx.fillStyle = 'rgba(246,239,220,0.94)';
    roundRect(ctx, (PANEL_X - wdt) / 2, 140, wdt, 38, 10); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.fillText(game.message, PANEL_X / 2, 164, wdt - 24);
    ctx.textAlign = 'left';
  }
  // Cast power bar.
  if (game.phase === 'charging') {
    const bx = PANEL_X / 2 - 190, by = 196;
    ctx.fillStyle = 'rgba(16,38,44,0.7)';
    roundRect(ctx, bx - 8, by - 8, 396, 42, 10); ctx.fill();
    const grad = ctx.createLinearGradient(bx, 0, bx + 380, 0);
    grad.addColorStop(0, '#7ac74f'); grad.addColorStop(0.65, '#ffd76a'); grad.addColorStop(1, '#e86a4a');
    ctx.fillStyle = grad;
    roundRect(ctx, bx, by, 380 * game.charge, 26, 7); ctx.fill();
    ctx.strokeStyle = '#fdf6dc'; ctx.lineWidth = 2;
    roundRect(ctx, bx, by, 380, 26, 7); ctx.stroke();
  }
  // Fight meters: tension (green zone), strain, distance, fish stamina.
  if (game.phase === 'fight' && game.hooked) {
    const h = game.hooked;
    const bx = 250, by = H - 108, bw = 470;
    ctx.fillStyle = 'rgba(16,38,44,0.72)';
    roundRect(ctx, bx - 16, by - 34, bw + 32, 122, 14); ctx.fill();
    ctx.fillStyle = '#fdf6dc';
    ctx.font = '700 16px Georgia, serif';
    ctx.fillText(`${h.fish.name} · ${h.kg.toFixed(1)} kg${h.perfect ? ' · perfect strike' : ''}`, bx, by - 12);
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.max(0, h.dist).toFixed(0)} m out`, bx + bw, by - 12);
    ctx.textAlign = 'left';
    // Tension with a green sweet zone.
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    roundRect(ctx, bx, by, bw, 20, 7); ctx.fill();
    ctx.fillStyle = 'rgba(122,199,79,0.55)';
    ctx.fillRect(bx + bw * 0.3, by, bw * 0.45, 20);
    ctx.fillStyle = h.tension > 0.9 ? '#ff5a3c' : h.tension > 0.75 ? '#ffb36a' : '#ffd76a';
    roundRect(ctx, bx, by, bw * Math.min(1, h.tension), 20, 7); ctx.fill();
    // Needle marking the exact tension, so the green zone is readable
    // even when the fill colour blends with it.
    const needleX = bx + bw * Math.min(1, Math.max(0, h.tension));
    ctx.fillStyle = '#fdf6dc';
    ctx.strokeStyle = 'rgba(16,38,44,0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(needleX - 6, by - 7); ctx.lineTo(needleX + 6, by - 7); ctx.lineTo(needleX, by + 1);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillRect(needleX - 1.2, by, 2.4, 20);
    ctx.fillStyle = '#fdf6dc';
    ctx.font = '600 13px Georgia, serif';
    ctx.fillText('LINE TENSION — keep it in the green', bx, by + 38);
    // Strain (how close the line is to snapping) and stamina.
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    roundRect(ctx, bx, by + 46, bw * 0.48, 12, 6); ctx.fill();
    ctx.fillStyle = '#ff5a3c';
    roundRect(ctx, bx, by + 46, bw * 0.48 * Math.min(1, h.strain), 12, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    roundRect(ctx, bx + bw * 0.52, by + 46, bw * 0.48, 12, 6); ctx.fill();
    ctx.fillStyle = '#7ac7d4';
    roundRect(ctx, bx + bw * 0.52, by + 46, bw * 0.48 * Math.max(0, h.stamina / h.maxStamina), 12, 6); ctx.fill();
    ctx.fillStyle = '#fdf6dc';
    ctx.fillText('line strain', bx, by + 76);
    ctx.fillText('fish stamina', bx + bw * 0.52, by + 76);
    // Direction arrow: steer the other way.
    const ax = bx + bw / 2, ay = by - 58;
    ctx.fillStyle = h.surge > 0 ? '#ff9a7a' : '#ffd76a';
    ctx.font = '700 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(h.dir < 0 ? '◀ fish runs left — steer D' : 'fish runs right — steer A ▶', ax, ay);
    ctx.textAlign = 'left';
  }
  // Depth gauge on the right edge of the water.
  const gx = PANEL_X - 50, gy = 380, gh = 330;
  ctx.fillStyle = 'rgba(16,38,44,0.55)';
  roundRect(ctx, gx - 8, gy - 26, 36, gh + 52, 10); ctx.fill();
  ctx.fillStyle = '#cfe4da';
  ctx.font = '600 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DEPTH', gx + 10, gy - 10);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(gx + 6, gy, 8, gh);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(gx + 10, gy + game.depthFrac * gh, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf6dc';
  ctx.fillText(`${Math.round(game.depthFrac * game.spot.depth)}m`, gx + 10, gy + gh + 20);
  ctx.textAlign = 'left';
  void t;
}

export function drawTitle(ctx, game, buttons, mouse) {
  ctx.fillStyle = 'rgba(10,28,36,0.42)';
  ctx.fillRect(0, 0, PANEL_X, H);
  const cx = PANEL_X / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'italic 600 21px Georgia, serif';
  ctx.fillText('a quiet game of water, line and patience', cx, 118);
  ctx.fillStyle = '#fdf6dc';
  ctx.font = '700 76px Georgia, serif';
  ctx.fillText('The Lantern Tide', cx, 188);
  ctx.font = '600 21px Georgia, serif';
  ctx.fillStyle = '#eaf2e4';
  ctx.fillText('Cast, read the bobber, strike on the plunge — then land it without snapping the line.', cx, 228, PANEL_X - 90);
  ctx.font = '16.5px Georgia, serif';
  ctx.fillStyle = '#cfe4da';
  ctx.fillText('64 species · 10 waters · dawn to midnight · sell the basket, upgrade the tackle, fill the logbook.', cx, 258, PANEL_X - 90);
  MODES.forEach((mode, i) => {
    const y = 296 + i * 86;
    const hover = mouse.x > cx - 300 && mouse.x < cx + 300 && mouse.y > y && mouse.y < y + 72;
    ctx.fillStyle = hover ? '#fff8e6' : 'rgba(246,239,220,0.96)';
    roundRect(ctx, cx - 300, y, 600, 72, 14); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = hover ? 2.6 : 1.6; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '700 25px Georgia, serif';
    ctx.fillText(mode.name, cx, y + 32);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = 'rgba(33,50,58,0.78)';
    ctx.fillText(mode.blurb, cx, y + 56);
    buttons.push({ x: cx - 300, y, w: 600, h: 72, action: () => game.startMode(mode.id) });
  });
  ctx.fillStyle = '#eaf2e4';
  ctx.font = '600 16px Georgia, serif';
  ctx.fillText('SPACE / mouse: charge cast · strike · reel     A / D: steer     Q / E: depth     W: jig     M: mute', cx, 668);
  ctx.textAlign = 'left';
}

export function drawLandedCard(ctx, game, t) {
  const card = game.landedCard;
  if (!card) return;
  const cx = PANEL_X / 2, cy = 430;
  const pop = 1 + Math.max(0, 0.25 - (3.4 - card.timer)) * 0.8;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);
  ctx.fillStyle = 'rgba(246,239,220,0.97)';
  roundRect(ctx, -280, -150, 560, 300, 20); ctx.fill();
  ctx.strokeStyle = card.fish.rarity >= 4 ? '#c96a2e' : BRASS;
  ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = card.fish.rarity >= 4 ? '#c96a2e' : TEAL;
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText(card.isNew ? 'NEW SPECIES FOR THE LOGBOOK!' : card.perfect ? 'PERFECT STRIKE!' : 'LANDED!', 0, -112);
  drawFish(ctx, card.fish, 0, -28, Math.min(330, 120 + Math.pow(card.kg, 0.42) * 95), 1, { wag: t * 7 });
  ctx.fillStyle = INK;
  ctx.font = '700 36px Georgia, serif';
  ctx.fillText(card.fish.name, 0, 62);
  ctx.font = '600 21px Georgia, serif';
  ctx.fillStyle = 'rgba(33,50,58,0.85)';
  ctx.fillText(`${card.kg.toFixed(2)} kg · worth ${card.value} coins · +${card.xpGain} XP`, 0, 94);
  ctx.font = 'italic 15.5px Georgia, serif';
  ctx.fillStyle = 'rgba(33,50,58,0.72)';
  ctx.fillText(card.fish.note, 0, 124, 520);
  // Rarity stars.
  ctx.fillStyle = '#c96a2e';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('★'.repeat(card.fish.rarity) + '☆'.repeat(5 - card.fish.rarity), 0, -84);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawSummary(ctx, game, buttons) {
  const s = game.summary;
  if (!s) return;
  ctx.fillStyle = 'rgba(10,28,36,0.55)';
  ctx.fillRect(0, 0, PANEL_X, H);
  const cx = PANEL_X / 2;
  ctx.fillStyle = PAPER;
  roundRect(ctx, cx - 300, 190, 600, 360, 20); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = TEAL;
  ctx.font = '700 38px Georgia, serif';
  ctx.fillText(s.tournament ? 'Tournament result' : `Day ${s.day} — the day\u2019s worth`, cx, 262);
  ctx.fillStyle = INK;
  ctx.font = '600 23px Georgia, serif';
  ctx.fillText(`${s.caught} fish landed · ${s.kg.toFixed(1)} kg`, cx, 322);
  ctx.fillText(s.tournament ? `Basket worth ${s.basketValue} coins` : `Earned ${s.earned} coins · basket holds ${s.basketValue}c`, cx, 362);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = 'rgba(33,50,58,0.75)';
  ctx.fillText(s.tournament ? 'Sell the basket in the Catch Log, or run it again.' : 'The lantern is lit for another day. Sell, upgrade, cast again.', cx, 406, 540);
  button(ctx, buttons, cx - 150, 446, 300, 54, s.tournament ? 'Fish on' : 'Start the new day',
    () => { game.summary = null; game.emit('ui'); }, { primary: true, size: 18, bold: true });
  ctx.textAlign = 'left';
}
