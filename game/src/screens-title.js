import { PALETTE as P, TITLE } from './palette-poster.js';
import { text, panel } from './draw-primitives.js';
import { drawHeroAircraft } from './aircraft-hero.js';
import { drawCaldera } from './terrain-caldera.js';
export function drawTitle(ctx, state) {
  drawCaldera(ctx, state, state.time);
  drawHeroAircraft(ctx, state, 756, 457, 1.05, -0.12);
  ctx.fillStyle = '#15151ddd'; ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'CALDERA', 70, 142, 83, P.bone, 900);
  text(ctx, 'VEIN', 72, 222, 76, P.orange, 900);
  text(ctx, 'THERMAL FLIGHT / VOLCANIC CAMPAIGN', 79, 256, 20, P.gold, 800);
  panel(ctx, 75, 285, 560, 92, P.orange);
  text(ctx, '24 SORTIES   /   48 STAGES   /   6 VENT FIELDS', 95, 319, 20, P.bone, 800);
  text(ctx, '36 REFITS   /   44 FEATS   /   12 FLIGHT DECISIONS', 95, 355, 19, P.gold, 800);
  panel(ctx, 78, 402, 470, 56, P.gold);
  text(ctx, 'FLY  →', 313, 441, 28, '#17171f', 900, 'center');
  text(ctx, 'RIDE HOT AIR FOR FREE ALTITUDE. THE SHIELD PAYS IN HEAT.', 80, 505, 16, P.bone, 700);
  text(ctx, 'THROTTLE W/S  ·  PITCH ↑↓  ·  BANK A/D  ·  POD SPACE  ·  COOLANT F  ·  GEAR G', 80, 534, 14, P.muted, 700);
  text(ctx, 'C COCKPIT  ·  CLICK OR ENTER TO START  ·  P PAUSE  ·  M MUTE', 80, 560, 14, P.muted, 700);
  text(ctx, TITLE, 640, 690, 12, P.muted, 600, 'center');
}
