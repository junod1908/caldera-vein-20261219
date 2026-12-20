import { PALETTE as P } from './palette-poster.js';
import { text, panel, line, circle } from './draw-primitives.js';
import { drawCaldera } from './terrain-caldera.js';
import { drawChaseAircraft } from './aircraft-hero.js';
import { recorderLines } from './flight-recorder.js';

function glowPanel(ctx, x, y, w, h, accent = P.gold, alpha = 0.9) {
  ctx.fillStyle = `rgba(17,18,27,${alpha})`;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

function drawDecisionCard(ctx, state) {
  glowPanel(ctx, 365, 82, 550, 112, P.gold, 0.93);
  text(ctx, 'FLIGHT DECISION', 390, 111, 16, P.gold, 900);
  text(ctx, 'RIDE THERMAL', 390, 145, 23, P.bone, 900);
  text(ctx, '+0 FUEL  /  +18% DAMAGE', 390, 171, 16, P.lava, 800);
  line(ctx, 650, 124, 650, 177, '#79644f', 1);
  text(ctx, 'COLD CLIMB', 690, 145, 23, P.bone, 900);
  text(ctx, '-22 FUEL  /  +500 FT', 690, 171, 16, P.green, 800);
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

// The v2 sortie-checklist panel, swapped in place for the flight recorder:
// same footprint, the ticked seals stay, the season log lines join them.
function drawRecorderPanel(ctx, state) {
  glowPanel(ctx, 1010, 512, 242, 160, P.gold, 0.9);
  text(ctx, 'FLIGHT RECORDER', 1028, 538, 16, P.gold, 900);
  text(ctx, 'SEASON LOG', 1028, 558, 12, P.muted, 900);
  for (let i = 0; i < 6; i++) {
    const x = 1029 + (i % 3) * 73;
    const y = 568 + Math.floor(i / 3) * 24;
    ctx.strokeStyle = i < 5 ? P.green : '#796d68';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 14, 14);
    if (i < 5) {
      ctx.beginPath(); ctx.moveTo(x + 2, y + 7); ctx.lineTo(x + 6, y + 12); ctx.lineTo(x + 13, y + 2); ctx.stroke();
    }
    text(ctx, `SEAL ${i + 1}`, x + 20, y + 12, 11, i < 5 ? P.bone : P.muted, 800);
  }
  recorderLines(state).forEach((logLine, i) => {
    text(ctx, logLine, 1028, 632 + i * 17, 13, i === 0 ? P.green : P.bone, 800);
  });
}

const PART_LABELS = {
  leftWing: 'L WING', rightWing: 'R WING', engine: 'ENGINE',
  tail: 'TAIL', heatShield: 'SHIELD', sealantTank: 'TANK'
};

function partColor(value) {
  return value >= 85 ? P.green : value >= 75 ? P.gold : P.lava;
}

// The v2 HULL gauge box, swapped in place for the 6-part damage diagram:
// six colour zones on one silhouette, only the two worst parts labelled
// in large type so it still reads when the sheet shrinks.
function drawDamageDiagram(ctx, state, x, y) {
  const parts = state.parts;
  text(ctx, '6-PART DAMAGE', x + 15, y + 24, 13, P.muted, 900);
  const cx = x + 62, cy = y + 56;
  const zone = (points, part) => {
    ctx.fillStyle = partColor(parts[part]);
    ctx.beginPath();
    points.forEach(([px, py], i) => i === 0 ? ctx.moveTo(cx + px * 1.18, cy + py * 1.18) : ctx.lineTo(cx + px * 1.18, cy + py * 1.18));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#14161f'; ctx.lineWidth = 2; ctx.stroke();
  };
  zone([[-10, -6], [-52, 10], [-52, 20], [-10, 12]], 'leftWing');
  zone([[10, -6], [52, 10], [52, 20], [10, 12]], 'rightWing');
  zone([[-8, 16], [8, 16], [14, 30], [-14, 30]], 'tail');
  zone([[-9, -24], [9, -24], [10, 16], [-10, 16]], 'heatShield');
  circle(ctx, cx, cy - 2, 9, partColor(parts.engine), '#14161f', 2);
  circle(ctx, cx, cy + 12, 6, partColor(parts.sealantTank), '#14161f', 2);
  const worst = Object.keys(PART_LABELS)
    .sort((a, b) => parts[a] - parts[b]).slice(0, 2);
  worst.forEach((part, i) => {
    text(ctx, `${PART_LABELS[part]} ${Math.round(parts[part])}%`,
      x + 128, y + 46 + i * 26, 19, partColor(parts[part]), 900);
  });
}

function drawBottomGauges(ctx, state) {
  const gauges = [
    ['THR', state.throttle * 100, P.gold],
    ['HEAT', state.heat, P.lava],
    ['FUEL', state.fuel, P.green]
  ];
  glowPanel(ctx, 270, 584, 720, 88, P.steel, 0.88);
  gauges.forEach(([label, value, color], i) => {
    const x = 270 + i * 151;
    if (i > 0) line(ctx, x, 598, x, 658, '#66584f', 1);
    text(ctx, label, x + 15, 608, 12, P.muted, 900);
    text(ctx, Math.round(value) + '%', x + 15, 644, 28, color, 900);
    ctx.fillStyle = '#453e46'; ctx.fillRect(x + 15, 654, 101, 5);
    ctx.fillStyle = color; ctx.fillRect(x + 15, 654, 101 * Math.max(0, Math.min(1, value / 100)), 5);
  });
  line(ctx, 723, 598, 723, 658, '#66584f', 1);
  drawDamageDiagram(ctx, state, 723, 584);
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
  drawDepthVignette(ctx);
  // One cover marker over the open lava corridor, clear of the decision card.
  const ring = { x: 640, y: 350, r: 66 + Math.sin(state.time * 2.5) * 5 };
  ctx.shadowColor = '#ffd477'; ctx.shadowBlur = 30;
  circle(ctx, ring.x, ring.y, ring.r, null, '#ffd477', 8);
  ctx.shadowBlur = 0;
  circle(ctx, ring.x, ring.y, ring.r + 13, null, '#fff0b677', 2);
  text(ctx, 'SEAL TARGET  /  820 M', ring.x, ring.y - ring.r - 20, 16, P.bone, 900, 'center');
  // The aircraft is foregrounded over the lava lake with cast shadow and heat haze.
  ctx.save(); ctx.globalAlpha = 0.28; ctx.filter = 'blur(9px)';
  ctx.fillStyle = '#080a10'; ctx.beginPath(); ctx.ellipse(640, 555, 220, 40, -0.06, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  drawChaseAircraft(ctx, state, 640, 500, 1.18, -0.11);
  drawTopStrip(ctx, state);
  drawDecisionCard(ctx, state);
  drawRecorderPanel(ctx, state);
  drawBottomGauges(ctx, state);
  text(ctx, 'A / D BANK   ·   W / S THROTTLE   ·   SPACE SEALANT', 640, 706, 13, P.muted, 800, 'center');
  effects.draw(ctx, state);
}
