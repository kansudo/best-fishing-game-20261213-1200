// The painted world: sky by hour, water with a cutaway view of what swims
// below, scenery per spot kind, weather, and the angler on the bank whose rod
// bends with the line's tension. Everything is drawn, nothing is loaded.

export const W = 1280;
export const H = 800;
export const PANEL_X = 946;      // right-hand logbook panel starts here
export const WATER_Y = 336;      // surface line
export const ANGLER = { x: 168, y: WATER_Y - 6 };

const SKY = {
  dawn: ['#f2b183', '#fbe3c2', '#ffeecf'],
  morning: ['#a8d8ee', '#dff2ec', '#fdf6dc'],
  noon: ['#7ec3ec', '#cdeef2', '#fef9e2'],
  dusk: ['#e8876a', '#f7c489', '#ffe3b3'],
  night: ['#16263e', '#2c4460', '#46617e'],
};
const WATER_TINT = {
  dawn: 'rgba(247,196,137,0.20)', morning: 'rgba(190,230,230,0.10)',
  noon: 'rgba(170,225,240,0.08)', dusk: 'rgba(232,135,106,0.22)', night: 'rgba(10,24,44,0.42)',
};

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}

export function drawSky(ctx, spot, time, weather, t) {
  const pal = SKY[time];
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, pal[0]); grad.addColorStop(0.65, pal[1]); grad.addColorStop(1, pal[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_X, WATER_Y + 2);
  // Sun or moon, placed by the hour.
  const sunPos = { dawn: [0.16, 0.78], morning: [0.34, 0.4], noon: [0.55, 0.18], dusk: [0.82, 0.8], night: [0.78, 0.24] }[time];
  const sx = sunPos[0] * PANEL_X, sy = sunPos[1] * WATER_Y;
  if (time === 'night') {
    ctx.fillStyle = '#f4ecd2';
    ctx.beginPath(); ctx.arc(sx, sy, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pal[0];
    ctx.beginPath(); ctx.arc(sx + 13, sy - 7, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) {
      const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * PANEL_X;
      const y = (Math.cos(i * 47.3) * 0.5 + 0.5) * WATER_Y * 0.75;
      const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
      ctx.globalAlpha = 0.35 + tw * 0.6;
      ctx.fillRect(x, y, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
  } else {
    const glow = ctx.createRadialGradient(sx, sy, 6, sx, sy, 150);
    glow.addColorStop(0, 'rgba(255,240,190,0.95)');
    glow.addColorStop(0.25, 'rgba(255,220,150,0.45)');
    glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 160, sy - 160, 320, 320);
    ctx.fillStyle = time === 'dawn' || time === 'dusk' ? '#ffb066' : '#fff3c4';
    ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
  }
  // Clouds drift; rain clouds sit lower and greyer.
  const cloudCount = weather === 'rain' ? 7 : weather === 'fog' ? 3 : 5;
  for (let i = 0; i < cloudCount; i++) {
    const speed = weather === 'wind' ? 26 : 7;
    const cx = ((i * 263 + t * speed) % (PANEL_X + 260)) - 130;
    const cy = 44 + (i % 3) * 42 + (weather === 'rain' ? 26 : 0);
    const s = 0.55 + (i % 4) * 0.16;
    ctx.fillStyle = time === 'night' ? 'rgba(40,58,84,0.8)'
      : weather === 'rain' ? 'rgba(120,134,148,0.85)' : 'rgba(255,255,255,0.72)';
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [12, -14, 26]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Birds by day.
  if (time !== 'night' && weather !== 'rain') {
    ctx.strokeStyle = 'rgba(40,60,74,0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const bx = ((i * 331 + t * 34) % (PANEL_X + 120)) - 60;
      const by = 70 + i * 26 + Math.sin(t * 2 + i * 2) * 6;
      const flap = Math.sin(t * 9 + i * 1.7) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx, by - 4, bx + 1, by);
      ctx.quadraticCurveTo(bx + 3, by - 4, bx + 13, by + flap);
      ctx.stroke();
    }
  }
  drawFarShore(ctx, spot, time, t);
}

function drawFarShore(ctx, spot, time, t) {
  const dark = time === 'night' ? 0.55 : time === 'dusk' || time === 'dawn' ? 0.25 : 0;
  const hill = lerpColor(spot.bank, '#16263e', dark);
  ctx.fillStyle = hill;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= PANEL_X; x += 47) {
    ctx.lineTo(x, WATER_Y - 46 - Math.sin(x * 0.011 + spot.id * 2.4) * 30 - Math.sin(x * 0.004) * 18);
  }
  ctx.lineTo(PANEL_X, WATER_Y);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= PANEL_X; x += 39) {
    ctx.lineTo(x, WATER_Y - 14 - Math.abs(Math.sin(x * 0.02 + spot.id)) * 22);
  }
  ctx.lineTo(PANEL_X, WATER_Y);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  // Spot landmarks on the far shore.
  ctx.fillStyle = lerpColor(spot.bank, '#101c2c', dark + 0.15);
  if (spot.kind === 'harbor' || spot.kind === 'channel') {
    // Lighthouse with a sweeping beam at dusk and night.
    const lx = PANEL_X - 120;
    ctx.fillRect(lx, WATER_Y - 128, 26, 128);
    ctx.fillStyle = '#e86a4a';
    ctx.fillRect(lx, WATER_Y - 104, 26, 20); ctx.fillRect(lx, WATER_Y - 64, 26, 20);
    ctx.fillStyle = '#2c3e4c';
    ctx.fillRect(lx - 4, WATER_Y - 146, 34, 18);
    if (time === 'night' || time === 'dusk' || time === 'dawn') {
      const ang = Math.sin(t * 0.5) * 0.5 + 2.75;
      const beam = ctx.createLinearGradient(lx + 13, WATER_Y - 137, lx + 13 + Math.cos(ang) * 420, WATER_Y - 137 + Math.sin(ang) * 420);
      beam.addColorStop(0, 'rgba(255,240,180,0.5)'); beam.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(lx + 13, WATER_Y - 137);
      ctx.lineTo(lx + 13 + Math.cos(ang - 0.07) * 430, WATER_Y - 137 + Math.sin(ang - 0.07) * 430);
      ctx.lineTo(lx + 13 + Math.cos(ang + 0.07) * 430, WATER_Y - 137 + Math.sin(ang + 0.07) * 430);
      ctx.fill();
    }
    // Moored boats.
    for (const bx of [PANEL_X - 300, PANEL_X - 430]) {
      ctx.fillStyle = '#5a4632';
      ctx.beginPath();
      ctx.moveTo(bx, WATER_Y - 4); ctx.lineTo(bx + 74, WATER_Y - 4); ctx.lineTo(bx + 60, WATER_Y + 10); ctx.lineTo(bx + 14, WATER_Y + 10);
      ctx.fill();
      ctx.fillRect(bx + 34, WATER_Y - 58, 4, 56);
      ctx.fillStyle = 'rgba(250,246,232,0.92)';
      ctx.beginPath(); ctx.moveTo(bx + 40, WATER_Y - 56); ctx.lineTo(bx + 40, WATER_Y - 8); ctx.lineTo(bx + 68, WATER_Y - 8); ctx.fill();
    }
  } else if (spot.kind === 'river') {
    // The stone bridge.
    ctx.fillStyle = lerpColor('#8a8f8a', '#101c2c', dark);
    ctx.fillRect(PANEL_X - 430, WATER_Y - 66, 360, 16);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(PANEL_X - 370 + i * 120, WATER_Y - 6, 44, Math.PI, 0);
      ctx.lineTo(PANEL_X - 326 + i * 120, WATER_Y);
      ctx.lineTo(PANEL_X - 414 + i * 120, WATER_Y);
      ctx.fill();
    }
    ctx.fillRect(PANEL_X - 430, WATER_Y - 82, 360, 6);
  } else if (spot.kind === 'reservoir') {
    ctx.fillStyle = lerpColor('#7a8894', '#101c2c', dark);
    ctx.beginPath();
    ctx.moveTo(PANEL_X - 330, WATER_Y); ctx.lineTo(PANEL_X - 300, WATER_Y - 96);
    ctx.lineTo(PANEL_X - 60, WATER_Y - 96); ctx.lineTo(PANEL_X - 30, WATER_Y);
    ctx.fill();
    ctx.fillRect(PANEL_X - 310, WATER_Y - 108, 260, 12);
  } else if (spot.kind === 'tarn') {
    ctx.fillStyle = lerpColor('#93a8b4', '#101c2c', dark);
    for (const [mx, mh] of [[560, 150], [700, 196], [840, 132]]) {
      ctx.beginPath();
      ctx.moveTo(mx - 130, WATER_Y); ctx.lineTo(mx, WATER_Y - mh); ctx.lineTo(mx + 130, WATER_Y);
      ctx.fill();
      ctx.fillStyle = time === 'night' ? '#c9d6e2' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(mx - 34, WATER_Y - mh + 40); ctx.lineTo(mx, WATER_Y - mh); ctx.lineTo(mx + 34, WATER_Y - mh + 40);
      ctx.lineTo(mx + 12, WATER_Y - mh + 30); ctx.lineTo(mx, WATER_Y - mh + 44); ctx.lineTo(mx - 14, WATER_Y - mh + 28);
      ctx.fill();
      ctx.fillStyle = lerpColor('#93a8b4', '#101c2c', dark);
    }
  } else {
    // Trees: willows, pines or mangroves by kind.
    for (let i = 0; i < 9; i++) {
      const tx = 330 + i * 74 + Math.sin(i * 7.3 + spot.id) * 18;
      if (tx > PANEL_X - 30) break;
      const th = 62 + ((i * 37 + spot.id * 13) % 44);
      ctx.fillStyle = lerpColor('#4c3a28', '#101c2c', dark);
      if (spot.kind !== 'reef') ctx.fillRect(tx - 3, WATER_Y - th * 0.45, 6, th * 0.45);
      ctx.fillStyle = lerpColor(spot.bank, '#101c2c', dark + 0.1);
      if (spot.kind === 'reef') {
        // Palms over coral sand, not pines: curved trunk, drooping fronds.
        const lean = Math.sin(i * 3.1 + spot.id) * 14;
        ctx.strokeStyle = lerpColor('#8a6a44', '#101c2c', dark);
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(tx, WATER_Y);
        ctx.quadraticCurveTo(tx + lean * 0.4, WATER_Y - th * 0.55, tx + lean, WATER_Y - th * 0.92);
        ctx.stroke();
        ctx.strokeStyle = lerpColor('#3e8a5a', '#101c2c', dark + 0.1);
        ctx.lineWidth = 3.4;
        for (let f = 0; f < 6; f++) {
          const ang = Math.PI * (0.08 + f * 0.17);
          const fx = tx + lean + Math.cos(ang) * th * 0.52;
          const fy = WATER_Y - th * 0.92 - Math.sin(ang) * th * 0.3 + th * 0.16;
          ctx.beginPath();
          ctx.moveTo(tx + lean, WATER_Y - th * 0.92);
          ctx.quadraticCurveTo(tx + lean + Math.cos(ang) * th * 0.34,
            WATER_Y - th * 0.92 - Math.sin(ang) * th * 0.34, fx, fy);
          ctx.stroke();
        }
      } else if (spot.kind === 'pond' || spot.kind === 'mangrove') {
        ctx.beginPath(); ctx.arc(tx, WATER_Y - th * 0.72, th * 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 2.4;
        for (let s = -3; s <= 3; s++) {
          ctx.beginPath();
          ctx.moveTo(tx + s * th * 0.13, WATER_Y - th * 0.72);
          ctx.quadraticCurveTo(tx + s * th * 0.2, WATER_Y - th * 0.34, tx + s * th * 0.16 + Math.sin(t * 1.3 + s) * 3, WATER_Y - 6);
          ctx.stroke();
        }
      } else {
        for (let tier = 0; tier < 3; tier++) {
          const wdt = th * (0.52 - tier * 0.13);
          const y0 = WATER_Y - th * 0.34 - tier * th * 0.24;
          ctx.beginPath();
          ctx.moveTo(tx - wdt / 2, y0); ctx.lineTo(tx, y0 - th * 0.34); ctx.lineTo(tx + wdt / 2, y0);
          ctx.fill();
        }
      }
    }
  }
}

export function drawWater(ctx, spot, time, weather, season, t) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, spot.water[0]);
  grad.addColorStop(1, spot.water[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, PANEL_X, H - WATER_Y);
  ctx.fillStyle = WATER_TINT[time];
  ctx.fillRect(0, WATER_Y, PANEL_X, H - WATER_Y);
  // Light shafts slanting into the depths by day.
  if (time !== 'night') {
    ctx.save();
    ctx.globalAlpha = time === 'noon' ? 0.13 : 0.09;
    ctx.fillStyle = '#fff6d8';
    for (let i = 0; i < 6; i++) {
      const x = 120 + i * 150 + Math.sin(t * 0.4 + i * 2) * 22;
      ctx.beginPath();
      ctx.moveTo(x, WATER_Y); ctx.lineTo(x + 46, WATER_Y);
      ctx.lineTo(x + 130, H); ctx.lineTo(x + 30, H);
      ctx.fill();
    }
    ctx.restore();
  }
  drawBottom(ctx, spot, season, t);
  // Surface sparkle and wavelets.
  ctx.strokeStyle = time === 'night' ? 'rgba(220,235,250,0.5)' : 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 + t * (weather === 'wind' ? 60 : 22)) % (PANEL_X + 80)) - 40;
    const y = WATER_Y + 3 + (i % 4) * 7;
    const len = 16 + (i % 5) * 7;
    ctx.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(t * 1.6 + i * 1.3));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 3.5, x + len, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(0, WATER_Y - 1.5, PANEL_X, 3);
}

function drawBottom(ctx, spot, season, t) {
  const floorY = H - 26;
  ctx.fillStyle = spot.kind === 'reef' ? '#d9c69a' : 'rgba(24,44,40,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= PANEL_X; x += 60) ctx.lineTo(x, floorY - Math.sin(x * 0.013 + spot.id * 3) * 16);
  ctx.lineTo(PANEL_X, H);
  ctx.closePath(); ctx.fill();
  // Rocks.
  ctx.fillStyle = 'rgba(52,66,72,0.8)';
  for (let i = 0; i < 7; i++) {
    const x = 90 + i * 128 + Math.sin(i * 9.1 + spot.id) * 26;
    const r = 20 + ((i * 29 + spot.id * 7) % 26);
    ctx.beginPath(); ctx.ellipse(x, floorY + 6, r, r * 0.55, 0, Math.PI, 0); ctx.fill();
  }
  if (spot.kind === 'reef') {
    // Coral heads in reef colours.
    const coral = ['#ff8a7a', '#ffb36a', '#e86a9a', '#8ad4c2'];
    for (let i = 0; i < 9; i++) {
      const x = 70 + i * 104 + Math.sin(i * 5.7) * 20;
      ctx.strokeStyle = coral[i % coral.length];
      ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(x, floorY + 8);
        ctx.quadraticCurveTo(x + b * 12, floorY - 26, x + b * 20 + Math.sin(t + i + b) * 3, floorY - 44 - Math.abs(b) * -6);
        ctx.stroke();
      }
    }
    ctx.lineCap = 'butt';
  }
  // Weeds and reeds swaying; autumn turns them amber, winter thins them.
  const weedColor = season === 'autumn' ? 'rgba(190,140,60,0.75)' : season === 'winter' ? 'rgba(90,110,100,0.6)' : 'rgba(46,130,92,0.8)';
  ctx.strokeStyle = weedColor;
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  const weedCount = season === 'winter' ? 12 : 22;
  for (let i = 0; i < weedCount; i++) {
    const x = 36 + i * (PANEL_X - 60) / weedCount + Math.sin(i * 12.9 + spot.id) * 14;
    const hgt = 54 + ((i * 41 + spot.id * 17) % 90);
    const sway = Math.sin(t * 1.2 + i * 1.7) * 9;
    ctx.beginPath();
    ctx.moveTo(x, floorY + 10);
    ctx.quadraticCurveTo(x + sway * 0.4, floorY - hgt * 0.6, x + sway, floorY - hgt);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
  // Rising bubbles.
  ctx.fillStyle = 'rgba(230,248,255,0.55)';
  for (let i = 0; i < 16; i++) {
    const x = (i * 197 + spot.id * 53) % PANEL_X;
    const y = H - ((t * (14 + (i % 5) * 5) + i * 89) % (H - WATER_Y - 30));
    ctx.beginPath(); ctx.arc(x + Math.sin(t * 3 + i) * 3, y, 1.8 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

// The near bank: dock planks or a grassy point, the angler, the lantern,
// the basket. rodTip is returned so the line can start exactly there.
export function drawAngler(ctx, spot, time, t, rodBend, castSwing, basketCount) {
  const { x, y } = ANGLER;
  // Bank / dock.
  if (['harbor', 'channel', 'reservoir'].includes(spot.kind)) {
    ctx.fillStyle = '#6a5138';
    ctx.fillRect(0, y + 8, 250, 14);
    ctx.fillStyle = '#7d6244';
    for (let i = 0; i < 6; i++) ctx.fillRect(6 + i * 41, y + 8, 36, 5);
    ctx.fillStyle = '#54402c';
    ctx.fillRect(28, y + 20, 12, 74); ctx.fillRect(196, y + 20, 12, 74);
  } else {
    ctx.fillStyle = spot.bank;
    ctx.beginPath();
    ctx.moveTo(0, H); ctx.lineTo(0, y - 4);
    ctx.quadraticCurveTo(150, y - 16, 268, y + 26);
    ctx.quadraticCurveTo(210, y + 150, 150, H);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(268, y + 26); ctx.quadraticCurveTo(210, y + 150, 150, H); ctx.stroke();
    // Grass tufts and flowers.
    ctx.strokeStyle = 'rgba(30,70,36,0.8)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 16; i++) {
      const gx = 14 + i * 15, gy = y - 6 + (i % 4) * 9;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 13); ctx.moveTo(gx + 4, gy); ctx.lineTo(gx + 8, gy - 11); ctx.stroke();
    }
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = ['#ffd76a', '#ff9ab0', '#ffffff'][i % 3];
      ctx.beginPath(); ctx.arc(26 + i * 32, y + 4 + (i % 3) * 12, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Lantern on a post: the game's namesake light, lit from dusk.
  const lx = 66, ly = y - 96;
  ctx.fillStyle = '#4c3a28';
  ctx.fillRect(lx - 3, ly, 6, 96);
  ctx.fillRect(lx - 3, ly - 4, 30, 5);
  const lit = time === 'night' || time === 'dusk' || time === 'dawn';
  if (lit) {
    const glow = ctx.createRadialGradient(lx + 24, ly + 16, 4, lx + 24, ly + 16, 120);
    glow.addColorStop(0, 'rgba(255,214,120,0.75)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 100, ly - 110, 250, 250);
  }
  ctx.fillStyle = '#2c3e4c';
  ctx.fillRect(lx + 14, ly + 2, 20, 28);
  ctx.fillStyle = lit ? '#ffd76a' : '#b8c8cc';
  ctx.fillRect(lx + 18, ly + 7, 12, 18);
  // Basket beside the angler, fish tails poking out as it fills.
  const bx = x - 78, by = y + 2;
  ctx.fillStyle = '#a87c48';
  ctx.beginPath();
  ctx.moveTo(bx, by - 26); ctx.lineTo(bx + 54, by - 26); ctx.lineTo(bx + 46, by + 8); ctx.lineTo(bx + 8, by + 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7d5a30'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(bx + 2, by - 18 + i * 9); ctx.lineTo(bx + 52, by - 18 + i * 9); ctx.stroke(); }
  if (basketCount > 0) {
    ctx.fillStyle = '#7fa8b4';
    for (let i = 0; i < Math.min(4, basketCount); i++) {
      const tx = bx + 12 + i * 11;
      ctx.beginPath();
      ctx.moveTo(tx, by - 24); ctx.lineTo(tx - 6, by - 40 - (i % 2) * 5); ctx.lineTo(tx + 7, by - 38);
      ctx.fill();
    }
  }
  // The angler: oilskin coat, wide hat, seated on a crate, leaning with effort.
  const lean = rodBend * 7 + Math.sin(t * 1.4) * 1.2;
  ctx.fillStyle = '#7d6244';
  ctx.fillRect(x - 26, y - 26, 52, 28); // crate
  ctx.strokeStyle = '#5d4830'; ctx.lineWidth = 2;
  ctx.strokeRect(x - 26, y - 26, 52, 28);
  // Legs and boots.
  ctx.strokeStyle = '#3c4a56'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 6, y - 30); ctx.lineTo(x + 30, y - 22); ctx.lineTo(x + 34, y + 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 14, y - 30); ctx.lineTo(x + 16, y - 16); ctx.lineTo(x + 18, y + 4); ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(x + 26, y - 2, 22, 9); ctx.fillRect(x + 10, y, 22, 9);
  // Coat.
  ctx.fillStyle = '#d98a3c';
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 28);
  ctx.quadraticCurveTo(x - 28 + lean, y - 84, x - 6 + lean, y - 96);
  ctx.quadraticCurveTo(x + 18 + lean, y - 92, x + 20, y - 60);
  ctx.quadraticCurveTo(x + 22, y - 38, x + 14, y - 28);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b86e28';
  ctx.fillRect(x - 2 + lean * 0.7, y - 92, 5, 62);
  // Head and hat.
  ctx.fillStyle = '#eec39a';
  ctx.beginPath(); ctx.arc(x + 4 + lean, y - 108, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2e3b3';
  ctx.beginPath(); ctx.ellipse(x + 4 + lean, y - 118, 30, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e3cd8a';
  ctx.beginPath(); ctx.arc(x + 4 + lean, y - 120, 16, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#b84a3c';
  ctx.fillRect(x - 12 + lean, y - 124, 32, 6);
  // Arms to the rod handle.
  const handX = x + 44 + lean, handY = y - 66;
  ctx.strokeStyle = '#d98a3c'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 12 + lean, y - 84); ctx.quadraticCurveTo(x + 34 + lean, y - 74, handX, handY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6 + lean, y - 72); ctx.quadraticCurveTo(x + 30 + lean, y - 58, handX - 12, handY + 12); ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = '#eec39a';
  ctx.beginPath(); ctx.arc(handX, handY, 7, 0, Math.PI * 2); ctx.fill();
  // Rod: a tapered curve from the hands; bend pulls the tip toward the fish.
  const baseAng = -0.72 + castSwing;
  const rodLen = 252;
  const tipX = handX + Math.cos(baseAng) * rodLen - rodBend * 86;
  const tipY = handY + Math.sin(baseAng) * rodLen + rodBend * 118;
  const midX = handX + Math.cos(baseAng) * rodLen * 0.55 - rodBend * 26;
  const midY = handY + Math.sin(baseAng) * rodLen * 0.55 + rodBend * 30;
  ctx.strokeStyle = '#5d4030';
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(handX - 26, handY + 20); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(handX, handY); ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  ctx.lineCap = 'butt';
  // Reel under the handle.
  ctx.fillStyle = '#8a94a0';
  ctx.beginPath(); ctx.arc(handX - 8, handY + 14, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a646e';
  ctx.beginPath(); ctx.arc(handX - 8, handY + 14, 4.5, 0, Math.PI * 2); ctx.fill();
  return { tipX, tipY, handX, handY };
}

export function drawWeather(ctx, weather, time, t) {
  if (weather === 'rain') {
    ctx.strokeStyle = 'rgba(200,225,245,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = (i * 83 + t * 260) % (PANEL_X + 60) - 30;
      const y = (i * 137 + t * 620) % H;
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17);
    }
    ctx.stroke();
    // Rain rings on the surface.
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    for (let i = 0; i < 14; i++) {
      const x = (i * 211 + Math.floor(t * 2) * 67) % PANEL_X;
      const r = 4 + ((t * 26 + i * 9) % 16);
      ctx.beginPath(); ctx.ellipse(x, WATER_Y + 6 + (i % 3) * 8, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  if (weather === 'fog') {
    for (let i = 0; i < 5; i++) {
      const y = 120 + i * 66 + Math.sin(t * 0.3 + i) * 8;
      const grad = ctx.createLinearGradient(0, y - 34, 0, y + 34);
      grad.addColorStop(0, 'rgba(238,244,244,0)');
      grad.addColorStop(0.5, 'rgba(238,244,244,0.3)');
      grad.addColorStop(1, 'rgba(238,244,244,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y - 34, PANEL_X, 68);
    }
  }
  if (weather === 'wind') {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 7; i++) {
      const y = 60 + i * 38;
      const x = ((i * 307 + t * 340) % (PANEL_X + 300)) - 150;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 60, y - 10 + Math.sin(t * 4 + i) * 5, x + 130, y);
      ctx.stroke();
    }
  }
}
