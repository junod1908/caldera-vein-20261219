import { currentFront } from './campaign-state.js';
export function updateThermalColumns(state, dt) {
  const distance = Math.hypot(state.x - state.thermal.x, state.z - state.thermal.z);
  state.inThermal = distance < state.thermal.radius;
  state.thermalLift = currentFront(state).thermal + 24;
  state.inAsh = Math.sin(state.z / 510 + state.seed) > 0.92;
  if (state.inThermal) {
    state.stats.thermalSeconds += dt;
    state.thermalHold += dt;
  }
}
export function enterThermal(state) {
  state.x = state.thermal.x;
  state.z = state.thermal.z - 70;
  state.throttle = 0;
  state.speed = 100;
  state.inThermal = true;
}
