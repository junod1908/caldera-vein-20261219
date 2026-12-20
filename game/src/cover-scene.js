import { PALETTE as P } from './palette-poster.js';
import { text, panel, line, circle } from './draw-primitives.js';
import { drawCaldera } from './terrain-caldera.js';
import { drawChaseAircraft } from './aircraft-hero.js';

function glowPanel(ctx, x, y, w, h, accent = P.gold, alpha = 0.9) {
  ctx.fillStyle = `rgba(17,18,27,${alpha})`;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

function drawDecisionCard(ctx, state) {
  glowPanel(ctx, 365, 82, 550, 112, P.gold, 0.93);
  text(ctx, 'RIM CREW / SORTIE CHOICE', 390, 108, 15, P.gold, 900);
  text(ctx, 'SEAL NOW', 390, 141, 22, P.bone, 900);
  text(ctx, '+6,000 SCORE / 3 CREW AT RISK', 390, 169, 14, P.lava, 800);
  line(ctx, 650, 124, 650, 177, '#79644f', 1);
  text(ctx, 'LIFT CREW FIRST', 690, 141, 21, P.bone, 900);
  text(ctx, '−18 FUEL / −55 SEC', 690, 169, 15, P.green, 800);
  text(ctx, '1 / 2 TO COMMIT', 640, 186, 11, P.muted, 800, 'center');
}

function drawTopStrip(ctx, state) {
  glowPanel(ctx, 28, 24, 1224, 66, P.steel, 0.86);
  const cells = [
    ['ALT', `${Math.round(state.altitude).toLocaleString('en-US')} FT`, P.green],
    ['SPD', `${Math.round(state.speed)} KT`, P.gold],
    ['HDG', `${String(Math.round(state.heading)).padStart(3, '0')}°`, P.bone]
  ];
  cells.forEach(([label, value, color], i) => {
    const x = 58 + i * 178;
    text(ctx, label, x, 48, 14, P.muted, 900);
    text(ctx, value, x, 76, 28, color, 900);
  });
  text(ctx, `SORTIE ${String(state.sortie).padStart(2, '0')} / 24`, 640, 53, 16, P.gold, 900, 'center');
  text(ctx, `SCORE ${state.score.toLocaleString('en-US')}`, 640, 77, 22, P.bone, 900, 'center');
  text(ctx, 'CINDER CROWN  /  FRONT 06', 1225, 53, 13, P.muted, 800, 'right');
}

function drawBottomGauges(ctx, state) {
  const gauges = [
    ['THR', state.throttle * 100, P.gold],
    ['HEAT', state.heat, P.lava],
    ['FUEL', state.fuel, P.green],
    ['HULL', Object.values(state.parts).reduce((sum, value) => sum + value, 0) / 6, P.bone]
  ];
  glowPanel(ctx, 270, 584, 604, 88, P.steel, 0.88);
  gauges.forEach(([label, value, color], i) => {
    const x = 270 + i * 151;
    if (i > 0) line(ctx, x, 598, x, 658, '#66584f', 1);
    text(ctx, label, x + 15, 608, 12, P.muted, 900);
    text(ctx, Math.round(value) + '%', x + 15, 644, 28, color, 900);
    ctx.fillStyle = '#453e46'; ctx.fillRect(x + 15, 654, 101, 5);
    ctx.fillStyle = color; ctx.fillRect(x + 15, 654, 101 * Math.max(0, Math.min(1, value / 100)), 5);
  });
}

function drawDepthVignette(ctx) {
  const fade = ctx.createLinearGradient(0, 90, 0, 690);
  fade.addColorStop(0, '#0d132000');
  fade.addColorStop(0.68, '#0d132000');
  fade.addColorStop(1, '#0d1320aa');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 90, 1280, 630);
  const side = ctx.createLinearGradient(0, 0, 220, 0);
  side.addColorStop(0, '#0b0e17bb'); side.addColorStop(1, '#0b0e1700');
  ctx.fillStyle = side; ctx.fillRect(0, 90, 220, 630);
  ctx.save(); ctx.translate(1280, 0); ctx.scale(-1, 1); ctx.fillRect(0, 90, 220, 630); ctx.restore();
}

export function drawCoverScene(ctx, state, effects) {
  drawCaldera(ctx, state, state.time, { cover: true });
  drawCoverRunway(ctx);
  drawDepthVignette(ctx);
  // One cover marker over the open lava corridor, clear of the decision card.
  const ring = { x: 666, y: 318, r: 65 + (state.reducedMotion ? 0 : Math.sin(state.time * 2.5) * 3) };
  // Side-rear bank exposes the lit fuselage and boom spacing above a soft lava shadow.
  ctx.save(); ctx.globalAlpha = 0.3; ctx.filter = 'blur(12px)';
  ctx.fillStyle = '#080a10'; ctx.beginPath(); ctx.ellipse(676, 600, 230, 35, -0.22, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  drawChaseAircraft(ctx, state, 700, 503, 1.34, -0.72);
  ctx.shadowColor = '#ffd477'; ctx.shadowBlur = state.reducedMotion ? 0 : 27;
  circle(ctx, ring.x, ring.y, ring.r, null, '#ffd477', 8);
  ctx.shadowBlur = 0;
  circle(ctx, ring.x, ring.y, ring.r + 12, null, '#fff0b677', 2);
  text(ctx, 'SEAL TARGET / 820 M', ring.x, ring.y - ring.r - 15, 15, P.bone, 900, 'center');
  drawTopStrip(ctx, state);
  drawDecisionCard(ctx, state);
  text(ctx, `SEALS ${state.sealedFronts.length} / 6`, 1194, 78, 17, P.green, 900, 'right');
  drawBottomGauges(ctx, state);
  glowPanel(ctx, 856, 497, 328, 54, P.gold, 0.92);
  text(ctx, `EVACUEES  ${state.stats.evacueesLifted || 0} / 12`, 1020, 530, 22, P.bone, 900, 'center');
  drawRimBeacon(ctx, state);
  text(ctx, 'X WINCH  ·  G GEAR  ·  RWY 09', 640, 706, 13, P.muted, 800, 'center');
  effects.draw(ctx, state);
}

function drawRimBeacon(ctx, state) {
  const pulse = state.reducedMotion ? 0 : Math.sin(state.time * 2.2) * 3;
  ctx.save();
  ctx.translate(1000, 453);
  ctx.shadowColor = '#79e6dc'; ctx.shadowBlur = 14 + pulse;
  ctx.strokeStyle = '#8df0df'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 13 + pulse, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffddb0'; ctx.beginPath(); ctx.arc(0, -3, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f3d4a2'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, 20); ctx.stroke();
  ctx.strokeStyle = '#dae4dc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(-7, 28); ctx.moveTo(0, 18); ctx.lineTo(7, 28); ctx.stroke();
  ctx.strokeStyle = '#d9e4dc'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.moveTo(-18, -45); ctx.lineTo(0, -12); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  text(ctx, state.evacueePriority ? 'CREW FIRST' : 'RIM BEACON', 1000, 493, 13, P.bone, 900, 'center');
}

function drawCoverRunway(ctx) {
  // Tapered slab reads as an approach surface with a physical threshold and destination.
  ctx.save();
  ctx.shadowColor = '#ffb94c99'; ctx.shadowBlur = 18;
  ctx.fillStyle = '#70605b';
  ctx.beginPath(); ctx.moveTo(552, 302); ctx.lineTo(729, 302); ctx.lineTo(1030, 537); ctx.lineTo(338, 537); ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#272c34';
  ctx.beginPath(); ctx.moveTo(564, 307); ctx.lineTo(717, 307); ctx.lineTo(989, 524); ctx.lineTo(381, 524); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f7e1b5'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(573, 317); ctx.lineTo(708, 317); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const t = i / 7;
    const y = 327 + t * 174, half = 70 + t * 222;
    ctx.fillStyle = i % 2 ? '#dfd0b3' : '#554e50';
    ctx.fillRect(640 - half, y, half * 2, 3 + t * 3);
  }
  ctx.setLineDash([11, 13]); ctx.strokeStyle = '#f8edcd'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(640, 321); ctx.lineTo(640, 511); ctx.stroke(); ctx.setLineDash([]);
  for (const x of [390, 980]) for (let i = 0; i < 6; i++) circle(ctx, x + (i % 2) * 8, 366 + i * 25, 4, '#ffdd77');
  text(ctx, '09', 640, 483, 52, '#fff1d0', 900, 'center');
  text(ctx, 'RWY 09  /  RIM APPROACH', 640, 552, 18, P.bone, 900, 'center');
  ctx.restore();
}
