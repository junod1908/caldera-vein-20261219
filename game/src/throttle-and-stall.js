import { clamp } from './palette-poster.js';
export function updateThrottleAndStall(state, controls, dt, modifiers = {}) {
  state.throttle = clamp(state.throttle + controls.throttle * dt * 0.3, 0, 1);
  const engineHealth = 0.55 + state.parts.engine / 220;
  const targetSpeed = (70 + state.throttle * 155 + (modifiers.thrust ?? state.upgrades.thrust)) * engineHealth;
  const drag = Math.abs(state.bank) * 7 + (state.gear ? 18 : 0) + (state.inAsh ? 8 : 0);
  state.speed += (targetSpeed - state.speed - drag - state.pitch * 40) * dt * 0.24;
  state.speed = clamp(state.speed, 30, 280);
  state.stall = state.speed < 78 - (modifiers.stallBuffer || 0) * 20;
  if (state.stall) state.pitch += dt * 0.6;
}
