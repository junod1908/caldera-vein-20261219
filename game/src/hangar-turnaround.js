import { PALETTE as P } from './palette-poster.js';
import { text, panel } from './draw-primitives.js';
import { drawHeroAircraft } from './aircraft-hero.js';
import { drawCampaignMap, drawFrontBadges } from './minimap-caldera.js';
import { REFITS } from './refits-36.js';
import { FEATS } from './feats-44.js';
import { currentStage, currentFront } from './campaign-state.js';
import { careerTotals } from './flight-recorder.js';

function drawHangarShell(ctx) {
  ctx.fillStyle = '#211e27'; ctx.fillRect(0, 0, 1280, 720);
  const haze = ctx.createLinearGradient(0, 0, 0, 720);
  haze.addColorStop(0, '#242638'); haze.addColorStop(0.7, '#46383d'); haze.addColorStop(1, '#76604b');
  ctx.fillStyle = haze; ctx.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 8; i++) {
    ctx.strokeStyle = i % 2 ? '#59443e' : '#423740'; ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(35 + i * 175, 0); ctx.quadraticCurveTo(120 + i * 150, 230, 25 + i * 175, 492); ctx.stroke();
  }
  ctx.fillStyle = '#76584a'; ctx.fillRect(0, 493, 1280, 227);
  for (let i = 0; i < 7; i++) { ctx.fillStyle = '#ffc36b'; ctx.fillRect(45 + i * 190, 68, 82, 8); }
}

function drawRefitGrid(ctx, state, clickTargets) {
  panel(ctx, 20, 494, 915, 208, '#b78054');
  text(ctx, '36 REFITS', 38, 520, 20, P.gold, 900);
  text(ctx, 'NAME  ·  COST  ·  ONE FLIGHT EFFECT', 165, 520, 12, P.muted, 800);
  REFITS.forEach((refit, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 35 + col * 148, y = 532 + row * 26;
    const owned = state.owned.includes(refit.id);
    const affordable = state.credits >= refit.cost;
    ctx.fillStyle = owned ? '#65694a' : affordable ? '#9b5038' : '#3c3438';
    ctx.fillRect(x, y, 138, 23);
    text(ctx, (owned ? '✓ ' : '') + refit.name, x + 6, y + 10, 10, P.bone, 800);
    text(ctx, owned ? 'READY' : `${refit.cost}  ·  ${refit.description}`, x + 6, y + 21, 9, P.gold, 700);
    clickTargets.push({ x, y, w: 138, h: 23, action: () => window.__caldera.buyRefit(refit.id) });
  });
}

function drawRecordPanel(ctx, state) {
  panel(ctx, 950, 235, 310, 256, '#b78054');
  text(ctx, 'CAREER RECORD — SEASON LOG', 970, 264, 16, P.gold, 900);
  text(ctx, `${state.sealedFronts.length} / 6 FRONTS SEALED`, 970, 296, 19, P.bone, 900);
  text(ctx, `${state.stats.completed} / 48 STAGES`, 970, 324, 16, P.bone, 700);
  text(ctx, `${state.feats.length} / 44 FEATS`, 970, 350, 16, P.bone, 700);
  text(ctx, `RECORDER ${careerTotals(state).sortiesFlown} / 24 · AIRFRAME ${Math.round(state.airframe || Object.values(state.parts).reduce((a, b) => a + b, 0) / 6)}%`, 970, 376, 15, P.green, 800);
  text(ctx, `CREDITS ${state.credits.toLocaleString('en-US')}`, 970, 418, 21, P.gold, 900);
  text(ctx, 'NEXT STAGE', 970, 450, 11, P.muted, 800);
  text(ctx, currentStage(state).name, 970, 475, 16, P.bone, 900);
}

export function drawHangar(ctx, state, clickTargets) {
  drawHangarShell(ctx);
  panel(ctx, 22, 16, 270, 60, P.orange);
  text(ctx, 'RIM HANGAR / TURNAROUND', 38, 43, 18, P.gold, 900);
  text(ctx, `SORTIE ${String(state.sortie).padStart(2, '0')} / 24  ·  ${currentFront(state).name}`, 38, 64, 14, P.bone, 700);
  drawHeroAircraft(ctx, state, 620, 370, 0.98, -0.06);
  ctx.strokeStyle = '#bda583'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(510, 473); ctx.lineTo(494, 401); ctx.lineTo(520, 401); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(750, 473); ctx.lineTo(765, 390); ctx.lineTo(785, 390); ctx.stroke();
  drawCampaignMap(ctx, 315, 36, 0.52);
  drawFrontBadges(ctx, 680, 30, 0.74);
  drawRefitGrid(ctx, state, clickTargets);
  drawRecordPanel(ctx, state);
  panel(ctx, 963, 521, 274, 70, P.orange);
  text(ctx, `LAUNCH SORTIE ${String(state.sortie).padStart(2, '0')}`, 1100, 551, 19, P.bone, 900, 'center');
  text(ctx, 'ENTER / CLICK', 1100, 578, 13, P.gold, 700, 'center');
  clickTargets.push({ x: 963, y: 521, w: 274, h: 70, action: () => window.__caldera.startNext() });
  const earned = FEATS.filter(feat => state.feats.includes(feat.id));
  text(ctx, `FEATS ${earned.length} / 44  ·  F COOLANT  ·  G GEAR`, 36, 700, 12, P.bone, 700);
}
