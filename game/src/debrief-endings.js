import { PALETTE as P } from './palette-poster.js';
import { text, panel } from './draw-primitives.js';
import { drawHeroAircraft } from './aircraft-hero.js';
import { drawCaldera } from './terrain-caldera.js';
import { FEATS } from './feats-44.js';

function winStat(ctx, label, value, x, y, color = P.bone) {
  text(ctx, label, x, y, 13, P.muted, 800);
  text(ctx, value, x, y + 31, 27, color, 900);
}

export function drawEnding(ctx, state, clickTargets) {
  drawCaldera(ctx, state, state.time);
  ctx.fillStyle = '#10121ad9'; ctx.fillRect(0, 0, 1280, 720);
  const win = state.outcome === 'win';
  text(ctx, win ? 'VEIN SEALED' : 'SORTIE LOST', 640, 83, 58, win ? P.gold : P.lava, 900, 'center');
  text(ctx, win ? 'CINDER CROWN / FINAL DEBRIEF' : 'AIRFRAME RECOVERY', 640, 111, 14, P.muted, 800, 'center');
  drawHeroAircraft(ctx, state, 640, 344, 0.68, 0);
  panel(ctx, 182, 144, 916, 360, win ? P.gold : P.lava);
  text(ctx, win ? 'CAMPAIGN COMPLETE' : 'CAMPAIGN INTERRUPTED', 218, 184, 22, P.gold, 900);
  text(ctx, win ? 'The six vent fronts are sealed and the caldera is quiet.' : (state.reason || 'The sortie ended before the vein could be sealed.'), 218, 214, 16, P.bone, 700);
  winStat(ctx, 'SCORE', state.score.toLocaleString('en-US'), 218, 265, P.gold);
  winStat(ctx, 'SORTIES / STAGES', '24 / 48', 418, 265);
  winStat(ctx, 'LANDINGS', state.stats.landings, 618, 265, P.green);
  winStat(ctx, 'AIRFRAME', `${Math.round(state.airframe || Object.values(state.parts).reduce((a, b) => a + b, 0) / 6)}%`, 818, 265, P.green);
  winStat(ctx, 'SEALS', state.stats.seals, 218, 363, P.bone);
  winStat(ctx, 'THERMAL TIME', `${Math.floor(state.stats.thermalSeconds)} SEC`, 418, 363, P.gold);
  winStat(ctx, 'REFITS', state.stats.refits, 618, 363, P.bone);
  winStat(ctx, 'FEATS', `${state.feats.length} / ${FEATS.length}`, 818, 363, P.gold);
  text(ctx, win ? 'LOSE CONDITION  ·  ZERO HULL / DRY TANKS / CLOCK ZERO' : `LOSS CAUSE  ·  ${state.reason}`, 218, 452, 13, P.muted, 800);
  panel(ctx, 490, 548, 300, 58, P.orange);
  text(ctx, 'R / ENTER  ·  RUN IT AGAIN', 640, 585, 20, P.bone, 900, 'center');
  text(ctx, 'CAMPAIGN RECORD SAVED', 640, 646, 13, P.muted, 700, 'center');
  clickTargets.push({ x: 490, y: 548, w: 300, h: 58, action: () => window.__caldera.restartCampaign() });
}
