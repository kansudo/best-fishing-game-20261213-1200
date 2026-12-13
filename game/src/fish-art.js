// Fish painter: every species is drawn from its catalogue row — body shape,
// colours and pattern — so a perch reads as a perch and a ray as a ray, in the
// water, on the line, in the basket and in the logbook alike.

function bodyPath(ctx, shape, L, H) {
  ctx.beginPath();
  if (shape === 'ray') {
    ctx.moveTo(-L * 0.5, 0);
    ctx.quadraticCurveTo(-L * 0.1, -H * 0.95, L * 0.42, -H * 0.28);
    ctx.quadraticCurveTo(L * 0.55, 0, L * 0.42, H * 0.28);
    ctx.quadraticCurveTo(-L * 0.1, H * 0.95, -L * 0.5, 0);
  } else if (shape === 'eel') {
    ctx.moveTo(-L * 0.5, -H * 0.18);
    ctx.quadraticCurveTo(0, -H * 0.5, L * 0.5, -H * 0.22);
    ctx.quadraticCurveTo(L * 0.56, 0, L * 0.5, H * 0.22);
    ctx.quadraticCurveTo(0, H * 0.5, -L * 0.5, H * 0.18);
    ctx.quadraticCurveTo(-L * 0.56, 0, -L * 0.5, -H * 0.18);
  } else if (shape === 'flat' || shape === 'round') {
    ctx.moveTo(-L * 0.5, 0);
    ctx.quadraticCurveTo(-L * 0.18, -H * 0.62, L * 0.3, -H * 0.5);
    ctx.quadraticCurveTo(L * 0.52, -H * 0.2, L * 0.52, 0);
    ctx.quadraticCurveTo(L * 0.52, H * 0.2, L * 0.3, H * 0.5);
    ctx.quadraticCurveTo(-L * 0.18, H * 0.62, -L * 0.5, 0);
  } else if (shape === 'pike') {
    ctx.moveTo(-L * 0.5, -H * 0.3);
    ctx.quadraticCurveTo(0, -H * 0.52, L * 0.34, -H * 0.34);
    ctx.lineTo(L * 0.56, -H * 0.1);
    ctx.lineTo(L * 0.56, H * 0.08);
    ctx.quadraticCurveTo(0, H * 0.52, -L * 0.5, H * 0.3);
    ctx.quadraticCurveTo(-L * 0.56, 0, -L * 0.5, -H * 0.3);
  } else if (shape === 'catfish') {
    ctx.moveTo(-L * 0.5, -H * 0.28);
    ctx.quadraticCurveTo(-L * 0.05, -H * 0.58, L * 0.36, -H * 0.46);
    ctx.quadraticCurveTo(L * 0.58, -H * 0.2, L * 0.56, 0);
    ctx.quadraticCurveTo(L * 0.58, H * 0.2, L * 0.36, H * 0.46);
    ctx.quadraticCurveTo(-L * 0.05, H * 0.58, -L * 0.5, H * 0.28);
    ctx.quadraticCurveTo(-L * 0.56, 0, -L * 0.5, -H * 0.28);
  } else { // perch, trout, carp, long, koi
    ctx.moveTo(-L * 0.5, 0);
    ctx.quadraticCurveTo(-L * 0.15, -H * 0.58, L * 0.28, -H * 0.48);
    ctx.quadraticCurveTo(L * 0.54, -H * 0.22, L * 0.56, 0);
    ctx.quadraticCurveTo(L * 0.54, H * 0.22, L * 0.28, H * 0.48);
    ctx.quadraticCurveTo(-L * 0.15, H * 0.58, -L * 0.5, 0);
  }
  ctx.closePath();
}

function tailPath(ctx, shape, L, H, wag) {
  ctx.beginPath();
  const tx = -L * 0.5, sway = wag * H * 0.22;
  if (shape === 'ray') {
    ctx.moveTo(tx, 0);
    ctx.quadraticCurveTo(tx - L * 0.45, sway - H * 0.1, tx - L * 0.72, sway + H * 0.34);
    ctx.lineWidth = Math.max(2, H * 0.07);
    ctx.stroke();
    return;
  }
  if (shape === 'eel') {
    ctx.moveTo(tx, -H * 0.16);
    ctx.quadraticCurveTo(tx - L * 0.24, sway, tx - L * 0.3, sway + H * 0.05);
    ctx.quadraticCurveTo(tx - L * 0.2, sway + H * 0.2, tx, H * 0.16);
  } else if (shape === 'flat' || shape === 'round') {
    ctx.moveTo(tx, 0);
    ctx.lineTo(tx - L * 0.2, -H * 0.42 + sway);
    ctx.lineTo(tx - L * 0.13, sway);
    ctx.lineTo(tx - L * 0.2, H * 0.42 + sway);
  } else {
    ctx.moveTo(tx, -H * 0.14);
    ctx.lineTo(tx - L * 0.26, -H * 0.55 + sway);
    ctx.quadraticCurveTo(tx - L * 0.16, sway, tx - L * 0.26, H * 0.55 + sway);
    ctx.lineTo(tx, H * 0.14);
  }
  ctx.closePath();
  ctx.fill();
}

function pattern(ctx, fish, L, H, seed) {
  ctx.save();
  bodyPath(ctx, fish.shape, L, H);
  ctx.clip();
  ctx.fillStyle = fish.accent;
  ctx.globalAlpha = 0.55;
  const rnd = (n) => {
    const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  if (fish.pattern === 'bars') {
    for (let i = 0; i < 5; i++) {
      const x = -L * 0.34 + i * L * 0.17;
      ctx.beginPath();
      ctx.moveTo(x, -H * 0.6); ctx.lineTo(x + L * 0.07, -H * 0.6);
      ctx.lineTo(x + L * 0.03, H * 0.6); ctx.lineTo(x - L * 0.04, H * 0.6);
      ctx.fill();
    }
  } else if (fish.pattern === 'spots' || fish.pattern === 'mottle') {
    const n = fish.pattern === 'spots' ? 26 : 18;
    for (let i = 0; i < n; i++) {
      const x = (rnd(i) - 0.5) * L * 0.92;
      const y = (rnd(i + 50) - 0.5) * H * 0.85;
      const r = H * (0.05 + rnd(i + 90) * (fish.pattern === 'spots' ? 0.07 : 0.16));
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (fish.pattern === 'stripe') {
    ctx.fillRect(-L * 0.52, -H * 0.09, L * 1.06, H * 0.18);
  } else if (fish.pattern === 'patch') {
    for (let i = 0; i < 6; i++) {
      const x = (rnd(i + 7) - 0.5) * L * 0.85;
      const y = (rnd(i + 31) - 0.5) * H * 0.7;
      ctx.beginPath();
      ctx.ellipse(x, y, L * (0.08 + rnd(i) * 0.1), H * (0.16 + rnd(i + 3) * 0.2), rnd(i + 5), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fish.pattern === 'scales') {
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = fish.accent;
    ctx.lineWidth = Math.max(1, H * 0.03);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 8; col++) {
        const x = -L * 0.42 + col * L * 0.12 + (row % 2) * L * 0.06;
        const y = -H * 0.36 + row * H * 0.24;
        ctx.beginPath(); ctx.arc(x, y, H * 0.13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }
  } else if (fish.pattern === 'glow') {
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = fish.accent;
    for (let i = 0; i < 7; i++) {
      const x = -L * 0.4 + i * L * 0.14;
      ctx.beginPath(); ctx.arc(x, H * 0.22, Math.max(2, H * 0.07), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, -H * 0.28, Math.max(1.5, H * 0.05), 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// Draw one fish centred at (x, y), head toward dir (1 = right, -1 = left).
// len is body length in px; opts: wag phase, alpha, silhouette, flip (belly up in the net).
export function drawFish(ctx, fish, x, y, len, dir = 1, opts = {}) {
  const H = len * (fish.shape === 'eel' ? 0.22 : fish.shape === 'flat' || fish.shape === 'round' ? 0.62 : fish.shape === 'ray' ? 0.5 : 0.42);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, opts.flip ? -1 : 1);
  if (opts.tilt) ctx.rotate(opts.tilt);
  ctx.globalAlpha = opts.alpha ?? 1;
  const wag = Math.sin(opts.wag ?? 0);
  const body = opts.silhouette ? 'rgba(10,34,44,0.55)' : fish.body;
  const belly = opts.silhouette ? 'rgba(10,34,44,0.4)' : fish.belly;
  ctx.fillStyle = opts.silhouette ? body : fish.accent;
  ctx.strokeStyle = opts.silhouette ? body : fish.accent;
  tailPath(ctx, fish.shape, len, H, wag);
  // Dorsal fin.
  if (!['ray', 'eel'].includes(fish.shape)) {
    ctx.beginPath();
    ctx.moveTo(-len * 0.16, -H * 0.44);
    ctx.quadraticCurveTo(len * 0.02, -H * (fish.shape === 'trout' ? 0.85 : 0.72), len * 0.2, -H * 0.42);
    ctx.quadraticCurveTo(len * 0.02, -H * 0.3, -len * 0.16, -H * 0.44);
    ctx.fill();
  }
  // Body with a belly gradient.
  const grad = ctx.createLinearGradient(0, -H * 0.6, 0, H * 0.6);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  bodyPath(ctx, fish.shape, len, H);
  ctx.fillStyle = grad;
  ctx.fill();
  if (!opts.silhouette) pattern(ctx, fish, len, H, fish.id + 1);
  // Pectoral fin, gill line, eye, mouth.
  ctx.globalAlpha = (opts.alpha ?? 1) * 0.85;
  ctx.fillStyle = opts.silhouette ? body : fish.accent;
  ctx.beginPath();
  ctx.ellipse(len * 0.16, H * 0.18, len * 0.11, H * 0.16, 0.7 + wag * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = opts.alpha ?? 1;
  ctx.strokeStyle = 'rgba(20,30,34,0.35)';
  ctx.lineWidth = Math.max(1, H * 0.035);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, H * 0.42, -1.1, 1.1);
  ctx.stroke();
  if (fish.shape === 'catfish') {
    ctx.strokeStyle = opts.silhouette ? body : fish.accent;
    ctx.lineWidth = Math.max(1.2, H * 0.04);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.52, s * H * 0.12);
      ctx.quadraticCurveTo(len * 0.72, s * H * 0.3, len * 0.86, s * H * 0.42);
      ctx.stroke();
    }
  }
  const eyeX = len * 0.4, eyeY = -H * 0.14, eyeR = Math.max(1.6, H * 0.09);
  ctx.fillStyle = '#fdfdf8';
  ctx.beginPath(); ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#18242c';
  ctx.beginPath(); ctx.arc(eyeX + eyeR * 0.25, eyeY, eyeR * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,34,0.55)';
  ctx.lineWidth = Math.max(1, H * 0.04);
  ctx.beginPath();
  ctx.arc(len * 0.5, H * 0.08, H * 0.14, 0.4, 2.2);
  ctx.stroke();
  ctx.restore();
}

export function fishLengthPx(kg) {
  // A 0.2 kg perch is hand-sized; a 40 kg legend fills the frame.
  return 34 + Math.pow(Math.max(0.03, kg), 0.42) * 62;
}
