import { PALETTE as P, clamp } from './palette-poster.js';
import { text, panel, bar, line } from './draw-primitives.js';
import { drawInstrumentStrip, drawArtificialHorizon } from './cockpit-gauges.js';
import { currentStage, currentFront } from './campaign-state.js';
import { DAMAGE_PARTS } from './fuel-heat-damage.js';
import { drawMiniMap } from './minimap-caldera.js';
import { runwayApproach } from './rim-runway-landing.js';
export function drawFlightHud(ctx, state, effects) {
  const stage = currentStage(state);
  panel(ctx, 26, 23, 310, 126, P.orange);
  text(ctx, `SORTIE ${String(state.sortie).padStart(2, '0')} / 24   ·   ${currentFront(state).name.toUpperCase()}`, 44, 49, 16, P.gold, 800);
  text(ctx, `STAGE ${state.stageIndex + 1} / 2`, 44, 75, 16, P.bone, 700);
  text(ctx, stage.name, 44, 111, 25, P.bone, 900);
  text(ctx, stage.hint, 44, 135, 14, P.muted, 600);
  panel(ctx, 26, 162, 310, 78);
  text(ctx, 'SCORE', 44, 190, 12, P.muted, 700);
  text(ctx, state.score.toLocaleString('en-US'), 44, 228, 36, P.gold, 900);
  text(ctx, `CREDITS  ${state.credits.toLocaleString('en-US')}`, 220, 218, 14, P.bone, 700);
  drawChecklist(ctx, state);
  drawDamage(ctx, state);
  drawMiniMap(ctx, state, 1091, 35, 162, 132);
  panel(ctx, 1091, 178, 162, 82, state.heat > 72 ? P.lava : P.steel);
  text(ctx, 'ASH WIND', 1104, 202, 12, P.muted, 700);
  text(ctx, `${currentFront(state).wind > 0 ? '↘' : '↙'} ${Math.abs(currentFront(state).wind)} KT`, 1104, 234, 23, P.gold, 800);
  text(ctx, `PRESSURE  ${Math.round(state.pressure)}%`, 1104, 252, 12, P.lava, 700);
  drawInstrumentStrip(ctx, state, false);
  drawDamageParts(ctx, state);
  drawWarnings(ctx, state);
  drawCrewApproach(ctx, state);
  drawDecision(ctx, state);
  drawRadio(ctx, state);
  effects.draw(ctx, state);
}
function drawCrewApproach(ctx, state) {
  const approach = runwayApproach(state);
  panel(ctx, 28, 270, 310, 70, state.evacueeLift?.payload ? P.gold : P.steel);
  text(ctx, `CREW ${state.evacueeLift?.payload || 0} / 12  ·  LIFTED ${state.stats.evacueesLifted || 0}`, 44, 296, 15, P.gold, 900);
  text(ctx, `RWY 09  ${approach.distance} M  ·  HDG ${approach.heading}°  ·  ${state.landingGrade || state.lastLandingGrade || 'APPROACH'}`, 44, 324, 13, P.bone, 800);
}
function drawChecklist(ctx, state) {
  panel(ctx, 1001, 283, 252, 143, '#92806a');
  text(ctx, 'SORTIE CHECKLIST', 1016, 307, 14, P.gold, 800);
  const count = Math.min(6, state.sealedFronts.length);
  for (let i = 0; i < 6; i++) {
    const x = 1019 + (i % 3) * 72, y = 335 + Math.floor(i / 3) * 39;
    ctx.strokeStyle = i < count ? P.green : '#81756d'; ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 15, 15);
    if (i < count) { ctx.beginPath(); ctx.moveTo(x + 2, y + 7); ctx.lineTo(x + 6, y + 12); ctx.lineTo(x + 14, y + 2); ctx.stroke(); }
    text(ctx, `SEAL ${i + 1}`, x + 21, y + 13, 11, i < count ? P.bone : P.muted, 700);
  }
}
function drawDamage(ctx, state) {
  panel(ctx, 1001, 443, 252, 101, '#8f4f3d');
  text(ctx, 'AIRFRAME / PART DAMAGE', 1016, 466, 13, P.gold, 800);
  const parts = DAMAGE_PARTS;
  const labels = ['L WING', 'R WING', 'ENGINE', 'TAIL', 'SHIELD', 'TANK'];
  parts.forEach((part, index) => {
    const x = 1016 + (index % 2) * 112, y = 485 + Math.floor(index / 2) * 17;
    text(ctx, labels[index], x, y + 9, 9, P.muted, 700);
    bar(ctx, x + 47, y, 40, state.parts[part], state.parts[part] > 45 ? P.green : P.lava);
    text(ctx, `${Math.round(100 - state.parts[part])}`, x + 107, y + 8, 9, P.bone, 700, 'right');
  });
}
function drawDamageParts(ctx, state) {
  panel(ctx, 425, 554, 430, 44);
  const labels = ['L-WING', 'R-WING', 'ENGINE', 'TAIL', 'SHIELD', 'TANK'];
  DAMAGE_PARTS.forEach((part, i) => {
    const x = 435 + i * 68;
    text(ctx, labels[i], x, 570, 9, P.muted, 700);
    bar(ctx, x, 579, 53, state.parts[part], state.parts[part] > 45 ? P.green : P.lava);
  });
}
function drawWarnings(ctx, state) {
  const warnings = [];
  if (state.stall) warnings.push(['STALL / NOSE DOWN', P.lava]);
  if (state.heat > 67) warnings.push(['HEAT / SHIELD COOKING', P.orange]);
  if (state.fuel < 20) warnings.push(['FUEL / TURN FOR RIM', P.gold]);
  if (state.inAsh) warnings.push(['ASH / TURBULENCE', P.orange]);
  warnings.forEach(([label, color], i) => {
    panel(ctx, 390, 25 + i * 42, 250, 34, color);
    text(ctx, `⚠  ${label}`, 404, 49 + i * 42, 16, color, 900);
  });
}
function drawDecision(ctx, state) {
  if (state.decision === null) return;
  const { DECISIONS } = window.__caldera.data;
  const item = DECISIONS[state.decision];
  panel(ctx, 357, 83, 556, 104, P.gold);
  text(ctx, `DECISION / ${item.name}`, 375, 109, 17, P.gold, 900);
  text(ctx, `1  ${item.options[0].label}`, 375, 139, 15, P.bone, 800);
  text(ctx, `2  ${item.options[1].label}`, 375, 165, 15, P.bone, 800);
}
function drawRadio(ctx, state) {
  if (!state.radio || state.time > state.radio.until) return;
  panel(ctx, 381, 211, 460, 52, '#8e715e');
  text(ctx, state.radio.name, 396, 231, 12, P.gold, 800);
  text(ctx, state.radio.line, 396, 252, 15, P.bone, 600);
}
export function drawCockpitHud(ctx, state, effects) {
  ctx.fillStyle = '#141821'; ctx.fillRect(0, 0, 1280, 720);
  ctx.save(); ctx.beginPath(); ctx.rect(78, 48, 1124, 414); ctx.clip();
  drawWorldWindow(ctx, state);
  ctx.restore();
  // Heavy cowl and readable physical instruments.
  ctx.fillStyle = '#161820'; ctx.fillRect(0, 463, 1280, 257);
  ctx.fillStyle = '#34323a'; ctx.fillRect(0, 458, 1280, 15);
  drawArtificialHorizon(ctx, 505, 484, 102, 67, state.pitch, state.bank);
  const gauges = [['RPM', state.throttle * 100, 100, '%', P.gold], ['ALT', state.altitude, 6000, 'FT', P.green], ['SPD', state.speed, 240, 'KT', P.green], ['FUEL', state.fuel, 100, '%', P.gold], ['HEAT', state.heat, 120, '°C', P.lava], ['HDG', state.heading, 360, '°', P.bone]];
  gauges.forEach((g, i) => drawCockpitDial(ctx, 170 + i * 188, 604, g));
  text(ctx, `CLIMB ${Math.round(-state.sink)} FT/S  ·  VEIN ${Math.round(state.integrity)}%`, 640, 626, 13, P.orange, 800, 'center');
  panel(ctx, 438, 666, 404, 37, '#aa714b');
  text(ctx, `RWY 09  ·  CREW ${state.evacueeLift?.payload || 0}/12  ·  GEAR ${state.gear ? 'DOWN' : 'UP'}`, 640, 692, 17, P.gold, 900, 'center');
  text(ctx, `THROTTLE ${Math.round(state.throttle * 100)}%  ·  SEALANT ${state.sealant}  ·  COOLANT ${state.coolant}`, 640, 648, 14, P.bone, 700, 'center');
  if (state.heat > 67) { panel(ctx, 86, 75, 240, 36, P.lava); text(ctx, 'HEAT SHIELD / HOT', 99, 100, 17, P.lava, 900); }
  text(ctx, `${Math.round(state.altitude)} FT`, 1110, 91, 22, P.green, 900);
  text(ctx, `${Math.round(state.speed)} KT`, 1110, 120, 22, P.gold, 900);
  text(ctx, `${String(Math.round(state.heading)).padStart(3,'0')}° HDG`, 1110, 149, 22, P.bone, 900);
  effects.draw(ctx, state);
}
function drawCockpitDial(ctx, x, y, [label, value, max, unit, color]) {
  ctx.fillStyle = '#22232b'; ctx.fillRect(x - 56, y - 54, 112, 126);
  ctx.strokeStyle = '#987c5c'; ctx.strokeRect(x - 56, y - 54, 112, 126);
  ctx.beginPath(); ctx.arc(x, y, 36, 0, Math.PI * 2); ctx.fillStyle = '#0e131a'; ctx.fill(); ctx.strokeStyle = '#dcac70'; ctx.lineWidth = 2; ctx.stroke();
  const a = Math.PI * (0.8 + clamp(value / max, 0, 1) * 1.4);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 27, y + Math.sin(a) * 27); ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, Math.round(value), x, y + 8, 18, P.bone, 800, 'center');
  text(ctx, label, x, y + 64, 13, color, 800, 'center');
  text(ctx, unit, x, y - 40, 10, P.muted, 700, 'center');
}
function drawWorldWindow(ctx, state) {
  const grad = ctx.createLinearGradient(0, 50, 0, 470); grad.addColorStop(0, '#593e48'); grad.addColorStop(1, '#ffab63');
  ctx.fillStyle = grad; ctx.fillRect(78, 48, 1124, 414);
  ctx.fillStyle = '#29242f'; ctx.beginPath(); ctx.moveTo(78, 290); ctx.lineTo(250, 210); ctx.lineTo(418, 295); ctx.lineTo(535, 235); ctx.lineTo(650, 306); ctx.lineTo(860, 220); ctx.lineTo(1202, 315); ctx.lineTo(1202, 462); ctx.lineTo(78, 462); ctx.fill();
  const lava = ctx.createLinearGradient(0, 310, 0, 462); lava.addColorStop(0, '#bd4330'); lava.addColorStop(1, '#f08038');
  ctx.fillStyle = lava; ctx.fillRect(78, 335, 1124, 127);
  for (let i = 0; i < 24; i++) {
    const x = 95 + ((i * 193 + state.z / 8) % 1080);
    const y = 350 + (i * 29) % 110;
    ctx.fillStyle = i % 2 ? '#ffb444' : '#53333a'; ctx.fillRect(x, y, 15 + i % 34, 2 + i % 3);
  }
  ctx.fillStyle = '#4c4e53'; ctx.beginPath(); ctx.moveTo(552, 345); ctx.lineTo(728, 345); ctx.lineTo(860, 458); ctx.lineTo(420, 458); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#252b34'; ctx.beginPath(); ctx.moveTo(562, 349); ctx.lineTo(718, 349); ctx.lineTo(837, 454); ctx.lineTo(443, 454); ctx.closePath(); ctx.fill();
  ctx.setLineDash([8, 9]); line(ctx, 640, 352, 640, 454, '#fff0cf', 3); ctx.setLineDash([]);
  line(ctx, 565, 354, 715, 354, '#fff0cf', 4);
  text(ctx, '09', 640, 443, 31, '#fff0cf', 900, 'center');
  const x = 640 + Math.sin(state.reducedMotion ? 0 : state.time) * 24, y = 306;
  ctx.shadowColor = '#ffcf62'; ctx.shadowBlur = state.reducedMotion ? 0 : 15;
  ctx.strokeStyle = '#ffcf62'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(x, y, 58, 31, 0, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(566 + i * 49, 345); ctx.bezierCurveTo(530 + i * 58, 279, 650, 248, 600 + i * 25, 160); ctx.strokeStyle = '#ffca6266'; ctx.lineWidth = 3; ctx.stroke(); }
  text(ctx, 'THERMAL', 648, 170, 13, P.gold, 800, 'center');
  // Window frames.
  ctx.strokeStyle = '#10151c'; ctx.lineWidth = 17; ctx.strokeRect(75, 45, 1130, 420);
  ctx.beginPath(); ctx.moveTo(640, 53); ctx.lineTo(640, 234); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(85, 450); ctx.lineTo(1195, 450); ctx.stroke();
}
