import { circle, text, line, panel } from './draw-primitives.js';
import { PALETTE as P } from './palette-poster.js';
export function drawMiniMap(ctx, state, x, y, w, h) {
  panel(ctx, x, y, w, h, '#957b68');
  ctx.save(); ctx.beginPath(); ctx.rect(x + 1, y + 1, w - 2, h - 2); ctx.clip();
  circle(ctx, x + w / 2, y + h / 2 + 5, 58, '#bc382c', '#b68d73', 8);
  circle(ctx, x + w / 2, y + h / 2 + 5, 40, '#f46b32', '#ffba53', 2);
  circle(ctx, x + w / 2, y + h / 2 + 5, 24, '#7d272c');
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; circle(ctx, x + w/2 + Math.cos(a)*58, y+h/2+5 + Math.sin(a)*44, 4, '#fff0cf'); }
  const angle = (state.heading - 84) * Math.PI / 180;
  circle(ctx, x + w / 2 + Math.sin(angle) * 12, y + h / 2 + 5 + Math.cos(angle) * 12, 5, P.gold);
  line(ctx, x + w - 27, y + 28, x + w - 12, y + 13, P.gold, 3);
  text(ctx, 'N', x + w - 10, y + 14, 11, P.bone, 800);
  text(ctx, 'CALDERA / RIM', x + 9, y + 16, 10, P.bone, 800);
  ctx.restore();
}
export function drawCampaignMap(ctx, x, y, scale = 1) {
  const cell = 43 * scale;
  for (let i = 0; i < 24; i++) {
    const col = i % 8, row = Math.floor(i / 8);
    const px = x + col * (cell + 3), py = y + row * (cell + 3);
    ctx.fillStyle = i < 22 ? ['#d85b32', '#b13a35', '#e28737', '#8f4e43'][i % 4] : i === 22 ? P.gold : '#51434b';
    ctx.fillRect(px, py, cell, cell);
    ctx.strokeStyle = i === 22 ? '#fff0cf' : '#907467'; ctx.strokeRect(px + .5, py + .5, cell - 1, cell - 1);
    text(ctx, String(i + 1).padStart(2, '0'), px + cell / 2, py + cell / 2 + 5, 15 * scale, i === 22 ? '#17171f' : P.bone, 800, 'center');
  }
}
export function drawFrontBadges(ctx, x, y, scale = 1) {
  const fronts = window.__caldera.data.VENT_FRONTS;
  fronts.forEach((front, i) => {
    const xx = x + (i % 3) * 165 * scale, yy = y + Math.floor(i / 3) * 62 * scale;
    circle(ctx, xx + 15 * scale, yy + 18 * scale, 12 * scale, ['#f27432','#e24730','#e8b144','#bc4038','#ff8042','#f2bb54'][i]);
    text(ctx, (i+1) + ' / ' + front.name, xx + 35 * scale, yy + 23 * scale, 13 * scale, P.bone, 800);
    text(ctx, 'THERMAL ' + front.thermal + ' / WIND ' + front.wind, xx + 35 * scale, yy + 43 * scale, 10 * scale, P.muted, 600);
  });
}
