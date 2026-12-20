import { PALETTE as P } from './palette-poster.js';
import { text, panel } from './draw-primitives.js';
import { drawHeroAircraft } from './aircraft-hero.js';
import { FEATS } from './feats-44.js';
import { seasonSummary } from './flight-recorder.js';

export function drawEnding(ctx, state, clickTargets) {
  const win = state.outcome === 'win';
  ctx.fillStyle = win ? '#f4dfb2' : '#28252d'; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = win ? '#e8c78e' : '#49323a'; ctx.fillRect(0, 0, 1280, 126);
  text(ctx, win ? 'VEIN SEALED' : 'SORTIE LOST', 640, 78, 58, win ? '#432e2a' : P.lava, 900, 'center');
  text(ctx, 'CINDER CROWN  /  RWY 09 DEBRIEF', 640, 108, 17, win ? '#63463b' : P.muted, 800, 'center');
  panel(ctx, 76, 148, 1128, 432, win ? '#a8784c' : P.lava);
  ctx.fillStyle = '#fff1d4'; ctx.fillRect(84, 156, 1112, 416);
  text(ctx, 'CAMPAIGN COMPLETE', 116, 200, 25, '#614035', 900);
  text(ctx, 'SCORE', 116, 248, 15, '#786354', 800);
  text(ctx, state.score.toLocaleString('en-US'), 116, 301, 48, '#a85c2e', 900);
  drawHeroAircraft(ctx, state, 925, 262, 0.40, -0.12);
  const delivered = state.stats.evacueesDelivered || 0;
  const rows = [
    ['SORTIES / STAGES', '24 / 48'], ['EVACUEES DELIVERED', `${delivered} / 12`],
    ['LANDING GRADE', state.lastLandingGrade || state.landingGrade || 'SMOOTH'], ['AIRFRAME', `${Math.round(state.airframe || Object.values(state.parts).reduce((a, b) => a + b, 0) / 6)}%`],
    ['STAGE SEALS', `${state.stats.seals}  /  48`], ['FEATS', `${state.feats.length} / ${FEATS.length}`]
  ];
  rows.forEach(([label, value], i) => {
    const x = 116 + (i % 3) * 350, y = 380 + Math.floor(i / 3) * 100;
    text(ctx, label, x, y, 14, '#786354', 800);
    text(ctx, value, x, y + 38, 27, i === 1 ? '#56805b' : '#493a36', 900);
  });
  text(ctx, win ? seasonSummary(state) + ' · CREW HOME' : `LOSS CAUSE  ·  ${state.reason}`, 116, 558, 14, '#79685b', 800);
  panel(ctx, 454, 612, 372, 60, P.orange);
  text(ctx, 'R / ENTER  ·  RUN IT AGAIN', 640, 651, 20, P.bone, 900, 'center');
  clickTargets.push({ x: 454, y: 612, w: 372, h: 60, action: () => window.__caldera.restartCampaign() });
}
