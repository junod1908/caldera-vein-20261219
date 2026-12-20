import { clamp } from './palette-poster.js';
import { evacueeFlightModifiers } from './evacuee-lift.js';

export const DAMAGE_PARTS = ['leftWing', 'rightWing', 'engine', 'tail', 'heatShield', 'sealantTank'];

const PART_PROFILES = {
  leftWing: { drag: 0.08, roll: -0.12, stall: 0.12 },
  rightWing: { drag: 0.08, roll: 0.12, stall: 0.12 },
  engine: { thrust: 0.34, heat: 0.18 },
  tail: { yaw: 0.28, pitch: 0.18 },
  heatShield: { heat: 0.4, sink: 0.12 },
  sealantTank: { accuracy: 0.3 }
};

export function airframe(state) {
  return DAMAGE_PARTS.reduce((sum, part) => sum + state.parts[part], 0) / DAMAGE_PARTS.length;
}

export function partHealth(state, part) {
  return clamp((state.parts[part] ?? 0) / 100, 0, 1);
}

export function damagePart(state, part, amount) {
  if (!DAMAGE_PARTS.includes(part)) return false;
  const before = state.parts[part];
  state.parts[part] = clamp(before - Math.max(0, amount), 0, 100);
  if (state.parts[part] !== before) {
    state.lastDamage = { part, amount: before - state.parts[part], at: state.time };
  }
  return true;
}

export function repairPart(state, part, amount) {
  if (!DAMAGE_PARTS.includes(part)) return false;
  state.parts[part] = clamp(state.parts[part] + Math.max(0, amount), 0, 100);
  return true;
}

export function handlingEffects(state) {
  const left = partHealth(state, 'leftWing');
  const right = partHealth(state, 'rightWing');
  const engine = partHealth(state, 'engine');
  const tail = partHealth(state, 'tail');
  const shield = partHealth(state, 'heatShield');
  const tank = partHealth(state, 'sealantTank');
  return {
    rollBias: (right - left) * 0.18,
    rollAuthority: Math.sqrt(left * right),
    thrustScale: 0.62 + engine * 0.38,
    yawAuthority: 0.55 + tail * 0.45,
    heatGain: 1.2 - shield * 0.35,
    sinkPenalty: (1 - shield) * 18,
    sealAccuracy: 0.6 + tank * 0.4,
    drag: (2 - left - right) * 0.08
  };
}

export function damageForecast(state, seconds = 30) {
  const effects = handlingEffects(state);
  const heatRate = (state.inThermal ? 5.7 : -3.2) * effects.heatGain + Math.max(0, state.throttle - 0.7) * 2.4;
  const projectedHeat = clamp(state.heat + heatRate * seconds, 0, 120);
  const heatDamage = projectedHeat > 66 ? (projectedHeat - 60) * 0.012 * seconds : 0;
  const ashDamage = state.inAsh ? seconds * 0.12 : 0;
  return {
    heat: projectedHeat,
    shield: clamp(state.parts.heatShield - heatDamage, 0, 100),
    engine: clamp(state.parts.engine - heatDamage * 0.45 - ashDamage, 0, 100),
    fuel: Math.max(0, state.fuel - burnRate(state, effects) * seconds)
  };
}

export function weakestPart(state) {
  return DAMAGE_PARTS.reduce((weakest, part) => state.parts[part] < state.parts[weakest] ? part : weakest, DAMAGE_PARTS[0]);
}

export function repairPriority(state) {
  const effects = handlingEffects(state);
  const forecast = damageForecast(state, 20);
  if (forecast.engine < 35) return 'ENGINE';
  if (forecast.shield < 35) return 'HEAT SHIELD';
  if (effects.rollAuthority < 0.55) return 'WING SPAR';
  return weakestPart(state).toUpperCase();
}

export function partStatus(state, part) {
  const health = partHealth(state, part);
  const profile = PART_PROFILES[part] || {};
  const warnings = [];
  if (health < 0.45) warnings.push('CRITICAL');
  if (profile.heat && state.heat > 68) warnings.push('HOT');
  if (profile.drag && state.speed > 205) warnings.push('LOAD');
  return { health, warnings, profile };
}

function burnRate(state, effects) {
  const crew = evacueeFlightModifiers(state);
  const throttleBurn = 0.045 + state.throttle * 0.25;
  const pitchBurn = Math.max(0, state.pitch) * 0.07;
  const damageTax = (1 - effects.thrustScale) * 0.08;
  return throttleBurn + pitchBurn + damageTax + crew.fuelBurn;
}

function applyHeatStress(state, dt, effects) {
  const ambient = state.inThermal ? 5.7 : -3.2 * (1 + state.upgrades.cooling / 100);
  const engineHeat = Math.max(0, state.throttle - 0.7) * 2.4;
  state.heat = clamp(state.heat + (ambient + engineHeat) * effects.heatGain * dt, 0, 120);
  if (state.heat > 66) damagePart(state, 'heatShield', (state.heat - 60) * 0.012 * dt);
  if (state.heat > 72) damagePart(state, 'engine', (state.heat - 65) * 0.006 * dt);
  if (state.heat > 82) damagePart(state, 'sealantTank', 0.08 * dt);
}

function applyEnvironmentStress(state, dt, effects) {
  if (state.inAsh) {
    damagePart(state, 'engine', (0.12 + effects.drag) * dt);
    damagePart(state, 'tail', 0.1 * dt);
    damagePart(state, state.bank < 0 ? 'leftWing' : 'rightWing', 0.15 * dt);
  }
  if (state.speed > 220) {
    const overspeed = (state.speed - 220) / 60;
    damagePart(state, 'leftWing', 0.22 * overspeed * dt);
    damagePart(state, 'rightWing', 0.22 * overspeed * dt);
  }
  if (state.altitude < 70 && state.speed > 125 && !state.gear) {
    damagePart(state, 'heatShield', 0.12 * dt);
  }
}

function syncDamageReadouts(state, effects) {
  state.damageEffects = effects;
  state.airframe = airframe(state);
  state.handlingPenalty = 1 - effects.rollAuthority;
  state.enginePenalty = 1 - effects.thrustScale;
  state.heatPenalty = Math.max(0, state.heat - 60) / 60;
  state.damageForecast = damageForecast(state, 20);
  state.repairPriority = repairPriority(state);
  state.partStatuses = Object.fromEntries(DAMAGE_PARTS.map(part => [part, partStatus(state, part)]));
}

export function updateFuelHeatDamage(state, dt) {
  const effects = handlingEffects(state);
  const burn = burnRate(state, effects) * dt;
  state.fuel = Math.max(0, state.fuel - burn);
  state.stats.fuelUsed += burn;
  applyHeatStress(state, dt, effects);
  applyEnvironmentStress(state, dt, effects);
  syncDamageReadouts(state, handlingEffects(state));
}

export function ventCoolant(state) {
  if (state.coolant <= 0) return false;
  state.coolant--;
  state.heat = Math.max(0, state.heat - 38);
  state.stats.coolantUsed++;
  state.lastCoolant = state.time;
  return true;
}
