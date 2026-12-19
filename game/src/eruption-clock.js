import { currentFront } from './campaign-state.js';
import { airframe } from './fuel-heat-damage.js';
export function updateEruptionClock(state, dt) {
  state.clock = Math.max(0, state.clock - dt);
  state.pressure = Math.min(100, state.pressure + currentFront(state).pressure * dt * 0.11);
  if (state.pressure > 80) state.integrity = Math.max(0, state.integrity - dt * 0.22);
  if (airframe(state) <= 0.1) return 'AIRFRAME LOST';
  if (state.fuel <= 0) return 'DRY TANKS';
  if (state.clock <= 0 || state.integrity <= 0) return 'ERUPTION';
  return null;
}
