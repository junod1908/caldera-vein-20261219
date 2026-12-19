import { clamp, lerp } from './palette-poster.js';
import { updateThrottleAndStall } from './throttle-and-stall.js';
export function updateFlightModel(state, controls, dt) {
  const wing = (state.parts.leftWing + state.parts.rightWing) / 200;
  const authority = (0.45 + wing * 0.55) * (1 + state.upgrades.handling / 100);
  state.bank = lerp(state.bank, controls.roll * 0.85 * authority, Math.min(1, dt * 2.8));
  state.pitch = lerp(state.pitch, controls.pitch * 0.72, Math.min(1, dt * (0.8 + state.parts.tail / 80)));
  updateThrottleAndStall(state, controls, dt);
  state.heading = (state.heading + (Math.sin(state.bank) * state.speed * 0.12 + controls.rudder * 10) * dt + 360) % 360;
  const angle = (state.heading - 84) * Math.PI / 180;
  state.x += Math.sin(angle) * state.speed * 0.514 * dt;
  state.z += Math.cos(angle) * state.speed * 0.514 * dt;
  state.sink = -state.pitch * state.speed * 0.48 - (state.stall ? 85 : 1.5);
  if (state.inThermal) state.sink += state.thermalLift;
  if (state.inAsh) state.sink += Math.sin(state.time * 7) * 15;
  state.altitude = clamp(state.altitude + state.sink * dt, -20, 8000);
}
