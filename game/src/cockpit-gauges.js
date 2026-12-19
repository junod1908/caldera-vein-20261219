import { circle, line, text } from './draw-primitives.js';
import { PALETTE as P } from './palette-poster.js';
export function drawGauge(ctx, x, y, r, label, value, max, unit, color = P.gold) {
  circle(ctx, x, y, r, '#10131b', '#907d68', 2);
  circle(ctx, x, y, r - 6, null, '#484856', 1);
  for (let tick = 0; tick <= 10; tick++) {
    const angle = Math.PI * (0.8 + tick * 1.4 / 10);
    line(ctx, x + Math.cos(angle) * (r - 9), y + Math.sin(angle) * (r - 9), x + Math.cos(angle) * (r - 15), y + Math.sin(angle) * (r - 15), '#c0a887', 1.4);
  }
  const angle = Math.PI * (0.8 + Math.max(0, Math.min(1, value / max)) * 1.4);
  line(ctx, x, y, x + Math.cos(angle) * (r - 17), y + Math.sin(angle) * (r - 17), color, 3);
  circle(ctx, x, y, 5, '#f4d09b');
  text(ctx, Math.round(value), x, y + 10, r > 43 ? 20 : 13, P.bone, 800, 'center');
  text(ctx, label, x, y + r + 16, 11, color, 700, 'center');
  if (unit) text(ctx, unit, x, y - r - 5, 9, P.muted, 600, 'center');
}
export function drawArtificialHorizon(ctx, x, y, width, height, pitch, bank) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, width, height); ctx.clip();
  ctx.translate(x + width / 2, y + height / 2);
  ctx.rotate(-bank);
  ctx.fillStyle = '#a26e68'; ctx.fillRect(-width, -height + pitch * 20, width * 2, height);
  ctx.fillStyle = '#332f39'; ctx.fillRect(-width, pitch * 20, width * 2, height);
  line(ctx, -width, pitch * 20, width, pitch * 20, '#f8e8c2', 2);
  line(ctx, -22, 0, 22, 0, P.gold, 3);
  line(ctx, 0, -18, 0, -4, P.gold, 3);
  ctx.restore();
}
export function drawInstrumentStrip(ctx, state, cockpit = false) {
  const y = cockpit ? 590 : 628;
  const gap = cockpit ? 105 : 132;
  const r = cockpit ? 38 : 31;
  const start = cockpit ? 180 : 240;
  const gauges = [
    ['SPD', state.speed, 240, 'KT', P.green], ['ALT', state.altitude, 6000, 'FT', P.gold],
    ['FUEL', state.fuel, 100, '%', P.green], ['HEAT', state.heat, 120, '°C', state.heat > 65 ? P.lava : P.orange],
    ['HULL', Object.values(state.parts).reduce((a, b) => a + b, 0) / 6, 100, '%', P.green],
    ['VEIN', state.integrity, 100, '%', P.orange], ['CLOCK', state.clock, 420, 'SEC', P.gold], ['HDG', state.heading, 360, '°', P.bone]
  ];
  gauges.forEach(([label, value, max, unit, color], index) => drawGauge(ctx, start + index * gap, y, r, label, value, max, unit, color));
}
