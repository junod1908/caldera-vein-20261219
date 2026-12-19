import { PALETTE as P } from './palette-poster.js';
import { text, panel } from './draw-primitives.js';
import { drawHeroAircraft } from './aircraft-hero.js';
import { drawCampaignMap, drawFrontBadges } from './minimap-caldera.js';
import { REFITS } from './refits-36.js';
import { FEATS } from './feats-44.js';
import { currentStage, currentFront } from './campaign-state.js';
export function drawHangar(ctx, state, clickTargets) {
  ctx.fillStyle = '#211e27'; ctx.fillRect(0, 0, 1280, 720);
  // Rim hangar: basalt ribs, amber work lamps and aircraft on service jacks.
  for (let i = 0; i < 8; i++) {
    ctx.strokeStyle = i % 2 ? '#59443e' : '#423740'; ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(35 + i * 175, 0); ctx.quadraticCurveTo(120 + i * 150, 230, 25 + i * 175, 492); ctx.stroke();
  }
  ctx.fillStyle = '#76584a'; ctx.fillRect(0, 493, 1280, 227);
  for (let i = 0; i < 7; i++) { ctx.fillStyle = '#ffc36b'; ctx.fillRect(45 + i * 190, 68, 82, 8); }
  panel(ctx, 22, 16, 270, 60, P.orange);
  text(ctx, 'RIM HANGAR / TURNAROUND', 38, 43, 18, P.gold, 900);
  text(ctx, 'SORTIE ' + String(state.sortie).padStart(2,'0') + ' / 24  ·  ' + currentFront(state).name, 38, 64, 14, P.bone, 700);
  drawHeroAircraft(ctx, state, 626, 361, 0.8, -0.06);
  ctx.strokeStyle = '#bda583'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(510, 473); ctx.lineTo(494, 401); ctx.lineTo(520, 401); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(750, 473); ctx.lineTo(765, 390); ctx.lineTo(785, 390); ctx.stroke();
  drawCampaignMap(ctx, 315, 36, 0.52);
  drawFrontBadges(ctx, 680, 30, 0.74);
  panel(ctx, 20, 490, 910, 214, '#b78054');
  text(ctx, '36 REFITS / COST → EFFECT / OWNED ITEMS STAY LIT', 38, 519, 20, P.gold, 900);
  REFITS.forEach((refit, i) => {
    const col = i % 6, row = Math.floor(i / 6), x = 35 + col * 146, y = 528 + row * 25;
    const owned = state.owned.includes(refit.id);
    const affordable = state.credits >= refit.cost;
    ctx.fillStyle = owned ? '#65694a' : affordable ? '#a24e35' : '#3c3438';
    ctx.fillRect(x, y, 137, 23);
    text(ctx, (owned ? '✓ ' : '') + refit.name, x + 5, y + 10, 10, P.bone, 800);
    text(ctx, owned ? 'READY' : refit.cost + ' → ' + refit.description, x + 5, y + 21, 9, P.gold, 700);
    clickTargets.push({ x, y, w: 137, h: 23, action: () => window.__caldera.buyRefit(refit.id) });
  });
  panel(ctx, 950, 236, 310, 168, '#b78054');
  text(ctx, '44 FEATS / LIVE RECORD', 968, 263, 18, P.gold, 900);
  const earned = FEATS.filter(feat => state.feats.includes(feat.id));
  FEATS.slice(0, 12).forEach((feat, i) => {
    const has = state.feats.includes(feat.id);
    text(ctx, (has ? '◆ ' : '◇ ') + feat.name, 968 + (i % 2) * 145, 288 + Math.floor(i / 2) * 17, 10, has ? P.gold : P.muted, 700);
  });
  text(ctx, 'EARNED ' + earned.length + ' / 44', 968, 394, 13, P.bone, 800);
  panel(ctx, 950, 419, 310, 71, P.gold);
  text(ctx, 'CREDITS  ' + state.credits.toLocaleString('en-US'), 970, 446, 20, P.bone, 900);
  text(ctx, 'NEXT  ' + currentStage(state).name, 970, 473, 16, P.gold, 800);
  panel(ctx, 963, 521, 274, 70, P.orange);
  text(ctx, 'LAUNCH SORTIE ' + String(state.sortie).padStart(2,'0'), 1100, 551, 19, P.bone, 900, 'center');
  text(ctx, 'ENTER / CLICK', 1100, 578, 13, P.gold, 700, 'center');
  clickTargets.push({ x: 963, y: 521, w: 274, h: 70, action: () => window.__caldera.startNext() });
  text(ctx, 'CURRENT AIRFRAME / ' + Math.round(Object.values(state.parts).reduce((a,b)=>a+b,0)/6) + '%  ·  F / COOLANT / G / LANDING GEAR', 36, 700, 12, P.bone, 700);
}
