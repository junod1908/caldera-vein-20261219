import { currentStage, currentFront } from './campaign-state.js';
export function dropSealant(state) {
  if (state.screen !== 'flight' || state.sealant <= 0 || state.time - state.lastDrop < 0.45) return { hit: false, blocked: true };
  state.sealant--;
  state.lastDrop = state.time;
  const drift = currentFront(state).wind * (1 - state.parts.sealantTank / 140);
  const lead = state.speed * 0.514 * Math.sqrt(Math.max(0, state.altitude) * 0.3048 / 4.9);
  const range = state.target.z - state.z;
  const error = Math.hypot(state.x + drift - state.target.x, range - lead);
  const tolerance = 280 + state.upgrades.accuracy * 2;
  const correctStage = ['seal', 'line'].includes(currentStage(state).kind);
  const hit = correctStage && error < tolerance && state.altitude > 180 && state.altitude < 1600 && state.speed < 220;
  if (hit) {
    state.stageHits++;
    state.stats.seals++;
    state.score += 6000;
    state.pressure = Math.max(0, state.pressure - 18);
    state.integrity = Math.min(100, state.integrity + 3);
  } else {
    state.stats.misses++;
    state.pressure = Math.min(100, state.pressure + 8);
  }
  return { hit, error: Math.round(error), range: Math.round(range), lead: Math.round(lead) };
}
