import { drawCaldera } from './terrain-caldera.js';
import { drawHeroAircraft } from './aircraft-hero.js';
export function drawChaseCamera(ctx, state, time, effects) {
  ctx.save();
  const shake = state.reducedMotion ? 0 : effects.trauma ** 2 * state.shakeStrength;
  ctx.translate(Math.sin(time * 47) * shake * 8, Math.cos(time * 39) * shake * 6);
  drawCaldera(ctx, state, time);
  drawHeroAircraft(ctx, state, 642, 422, 0.95, state.bank);
  ctx.restore();
}
