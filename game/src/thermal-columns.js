import { currentFront } from './campaign-state.js';
import { clamp } from './palette-poster.js';

function frontProfile(state) {
  const front = currentFront(state);
  return {
    base: front.thermal + 24,
    heat: front.pressure * 0.42,
    radius: 170 + front.thermal * 0.6,
    turbulence: 0.12 + front.wind / 240
  };
}

export function thermalStrength(state, distance = 0) {
  const profile = frontProfile(state);
  const normalized = clamp(1 - distance / profile.radius, 0, 1);
  const ring = normalized * normalized * (3 - 2 * normalized);
  const pressure = clamp((100 - state.pressure) / 100, 0.18, 1);
  const speedTradeoff = clamp(1 - Math.max(0, state.speed - 170) / 210, 0.35, 1);
  return profile.base * ring * pressure * speedTradeoff;
}

export function thermalHeatCost(state, strength) {
  const profile = frontProfile(state);
  const throttleRelief = 1 - state.throttle * 0.24;
  const shieldRelief = 0.5 + (state.parts.heatShield / 100) * 0.5;
  return strength * profile.heat * throttleRelief * shieldRelief * 0.012;
}

export function columnWindow(state) {
  const distance = state.thermalDistance || 0;
  const radius = state.thermalRadius || frontProfile(state).radius;
  const center = clamp(1 - distance / radius, 0, 1);
  return {
    entry: Math.round(distance / Math.max(1, state.speed * 0.514)),
    lift: Math.round(state.thermalLift || 0),
    heat: Math.round(state.thermalHeat || 0),
    safe: center > 0.28 && center < 1,
    core: center > 0.68
  };
}

export function thermalRouteScore(state) {
  const window = columnWindow(state);
  const fuelValue = clamp((100 - state.fuel) / 100, 0, 1);
  const heatRisk = clamp((state.heat - 45) / 75, 0, 1);
  return clamp((window.lift / 120) * (1 - heatRisk * 0.55) + fuelValue * 0.2, 0, 1);
}

export function thermalDrift(state, dt) {
  const front = currentFront(state);
  const gust = Math.sin(state.time * 0.7 + state.seed) * front.wind * 0.012;
  state.thermal.x += gust * dt;
  state.thermal.z += Math.cos(state.time * 0.3) * 0.35 * dt;
  return gust;
}

export function updateThermalColumns(state, dt) {
  thermalDrift(state, dt);
  const distance = Math.hypot(state.x - state.thermal.x, state.z - state.thermal.z);
  const profile = frontProfile(state);
  state.thermalRadius = profile.radius;
  state.thermalDistance = distance;
  state.inThermal = distance < profile.radius;
  state.thermalLift = thermalStrength(state, distance);
  state.thermalHeat = thermalHeatCost(state, state.thermalLift);
  state.inAsh = Math.sin(state.z / 510 + state.seed) > 0.92;
  state.thermalBand = state.inThermal ? (distance / profile.radius < 0.35 ? 'CORE' : 'SHEAR') : 'CLEAR';
  state.thermalWindow = columnWindow(state);
  state.thermalRouteScore = thermalRouteScore(state);
  if (state.inThermal) {
    state.stats.thermalSeconds += dt;
    state.thermalHold += dt;
    state.heat = clamp(state.heat + state.thermalHeat * dt, 0, 120);
  }
}

export function enterThermal(state) {
  state.x = state.thermal.x;
  state.z = state.thermal.z - 70;
  state.throttle = 0;
  state.speed = 100;
  state.inThermal = true;
  state.thermalHold = Math.max(state.thermalHold, 0.2);
}

export function leaveThermal(state) {
  state.inThermal = false;
  state.thermalHold = 0;
  state.thermalBand = 'CLEAR';
}

export function thermalAdvice(state) {
  if (!state.inThermal) return 'FIND THE GOLD COLUMN';
  if (state.thermalBand === 'CORE') return 'CORE LIFT / KEEP NOSE LEVEL';
  if (state.thermalBand === 'SHEAR') return 'SHEAR EDGE / REDUCE BANK';
  return 'THERMAL LOST';
}

export function columnReport(state) {
  return {
    distance: Math.round(state.thermalDistance || 0),
    lift: Math.round(state.thermalLift || 0),
    heat: Math.round(state.thermalHeat || 0),
    band: state.thermalBand || 'CLEAR'
  };
}
