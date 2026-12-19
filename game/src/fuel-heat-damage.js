import { clamp } from './palette-poster.js';
export const DAMAGE_PARTS = ['leftWing', 'rightWing', 'engine', 'tail', 'heatShield', 'sealantTank'];
export function airframe(state) {
  return DAMAGE_PARTS.reduce((sum, part) => sum + state.parts[part], 0) / DAMAGE_PARTS.length;
}
export function damagePart(state, part, amount) {
  if (!DAMAGE_PARTS.includes(part)) return false;
  state.parts[part] = clamp(state.parts[part] - amount, 0, 100);
  return true;
}
export function updateFuelHeatDamage(state, dt) {
  const burn = (0.045 + state.throttle * 0.25 + Math.max(0, state.pitch) * 0.07) * dt;
  state.fuel = Math.max(0, state.fuel - burn);
  state.stats.fuelUsed += burn;
  const cooling = (state.inThermal ? 0 : 3.2) * (1 + state.upgrades.cooling / 100);
  state.heat = clamp(state.heat + (state.inThermal ? 5.7 : -cooling) * dt, 0, 120);
  if (state.heat > 68) {
    damagePart(state, 'heatShield', (state.heat - 60) * 0.012 * dt);
    damagePart(state, 'engine', (state.heat - 65) * 0.006 * dt);
    damagePart(state, 'sealantTank', 0.1 * dt);
  }
  if (state.inAsh) {
    damagePart(state, 'engine', 0.18 * dt);
    damagePart(state, 'tail', 0.12 * dt);
    damagePart(state, state.bank < 0 ? 'leftWing' : 'rightWing', 0.16 * dt);
  }
  if (state.speed > 220) {
    damagePart(state, 'leftWing', 0.3 * dt);
    damagePart(state, 'rightWing', 0.3 * dt);
  }
}
export function ventCoolant(state) {
  if (state.coolant <= 0) return false;
  state.coolant--;
  state.heat = Math.max(0, state.heat - 38);
  state.stats.coolantUsed++;
  return true;
}
