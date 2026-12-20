import { clamp, lerp } from './palette-poster.js';
import { updateThrottleAndStall } from './throttle-and-stall.js';
import { evacueeFlightModifiers } from './evacuee-lift.js';

const AIR_DENSITY = [1.0, 0.92, 0.83, 0.72, 0.62, 0.54, 0.47, 0.4];

function densityAtAltitude(altitude) {
  const index = clamp(Math.floor(Math.max(0, altitude) / 1000), 0, AIR_DENSITY.length - 1);
  const next = Math.min(AIR_DENSITY.length - 1, index + 1);
  const mix = (Math.max(0, altitude) % 1000) / 1000;
  return lerp(AIR_DENSITY[index], AIR_DENSITY[next], mix);
}

export function liftCurve(speed, angle, density = 1, wingHealth = 1) {
  const normalizedSpeed = clamp(speed / 150, 0.2, 2.2);
  const angleResponse = clamp(1 - Math.abs(angle) * 0.62, 0.12, 1.12);
  const stallPenalty = Math.abs(angle) > 0.62 ? clamp(1 - (Math.abs(angle) - 0.62) * 1.7, 0.15, 1) : 1;
  return normalizedSpeed * normalizedSpeed * density * wingHealth * angleResponse * stallPenalty;
}

export function dragCurve(speed, bank, gear, ash, heat, refit = {}) {
  const parasite = 0.035 + Math.max(0, speed - 120) * 0.0012;
  const induced = Math.abs(bank) * 0.12 + Math.max(0, speed - 210) * 0.0025;
  const landing = gear ? 0.16 : 0;
  const ashDrag = ash ? 0.08 : 0;
  const heatDrag = Math.max(0, heat - 70) * 0.0014;
  const armor = refit.dragReduction ? refit.dragReduction : 0;
  return Math.max(0.02, parasite + induced + landing + ashDrag + heatDrag - armor);
}

export function stallMargin(state, controls) {
  const crew = evacueeFlightModifiers(state);
  const pitchDemand = Math.abs(controls.pitch) + Math.abs(state.bank) * 0.42;
  const speedMargin = (state.speed - 74 - crew.stallSpeed) / 110;
  const damageMargin = Math.min(state.parts.leftWing, state.parts.rightWing) / 100;
  return speedMargin + damageMargin * 0.35 - pitchDemand * 0.52;
}

export function refitFlightModifiers(state) {
  const upgrades = state.upgrades || {};
  return {
    thrust: (upgrades.thrust || 0) * 0.46,
    handling: (upgrades.handling || 0) / 100,
    cooling: (upgrades.cooling || 0) / 100,
    dragReduction: (upgrades.handling || 0) * 0.0008,
    stallBuffer: (upgrades.handling || 0) * 0.015,
    shieldLift: (upgrades.repair || 0) * 0.002
  };
}

export function controlSensitivity(state, speed = state.speed) {
  const speedFactor = clamp(speed / 155, 0.35, 1.35);
  const damage = Math.min(state.parts.leftWing, state.parts.rightWing) / 100;
  const handling = 1 + (state.upgrades.handling || 0) / 100;
  return clamp(speedFactor * (0.58 + damage * 0.42) * handling, 0.28, 1.5);
}

export function trimForApproach(state) {
  const altitudeError = (state.target?.altitude || 900) - state.altitude;
  const range = (state.target?.z || state.z + 1000) - state.z;
  return {
    pitch: clamp(altitudeError / 600, -0.7, 0.7),
    throttle: clamp(range / 1200, 0.25, 0.82),
    bank: clamp(((state.target?.x || 0) - state.x) / 500, -0.55, 0.55)
  };
}

export function flightTelemetry(state, controls) {
  const modifiers = refitFlightModifiers(state);
  const crew = evacueeFlightModifiers(state);
  return {
    density: densityAtAltitude(state.altitude),
    lift: liftCurve(state.speed, state.pitch, densityAtAltitude(state.altitude), wingHealth(state)),
    drag: dragCurve(state.speed, state.bank, state.gear, state.inAsh, state.heat, modifiers),
    margin: stallMargin(state, controls) + modifiers.stallBuffer,
    crew,
    sensitivity: controlSensitivity(state),
    approach: trimForApproach(state)
  };
}

function wingHealth(state) {
  const left = clamp(state.parts.leftWing / 100, 0, 1);
  const right = clamp(state.parts.rightWing / 100, 0, 1);
  return Math.sqrt(left * right);
}

function applyLiftAndSink(state, controls, dt, modifiers) {
  const crew = evacueeFlightModifiers(state);
  const density = densityAtAltitude(state.altitude);
  const angle = state.pitch + controls.pitch * 0.24;
  const lift = liftCurve(state.speed, angle, density, wingHealth(state));
  const targetLift = 18 + lift * 76 + modifiers.shieldLift * 40 - crew.climbPenalty;
  const gravity = 38 + state.speed * 0.04;
  const stallLoss = state.stall ? 96 : 0;
  const commandedClimb = -controls.pitch * state.speed * 0.19;
  state.sink = lerp(state.sink, gravity - targetLift - commandedClimb + stallLoss, Math.min(1, dt * 3.2));
  if (state.inThermal) state.sink -= state.thermalLift * (0.8 + density * 0.2);
  if (state.inAsh) state.sink += Math.sin(state.time * 7) * 15;
  state.altitude = clamp(state.altitude - state.sink * dt, -20, 8000);
}

function applyTurnDynamics(state, controls, dt, modifiers) {
  const authority = (0.44 + wingHealth(state) * 0.56) * (1 + modifiers.handling);
  const desiredBank = clamp(controls.roll * 0.86 * authority, -0.92, 0.92);
  const response = state.speed < 92 ? 1.3 : 2.8 + Math.min(1.4, state.speed / 240);
  state.bank = lerp(state.bank, desiredBank, Math.min(1, dt * response));
  const tailAuthority = clamp(state.parts.tail / 100, 0.3, 1);
  state.pitch = lerp(state.pitch, controls.pitch * 0.72 * tailAuthority, Math.min(1, dt * (0.8 + tailAuthority)));
  const yawRate = Math.sin(state.bank) * state.speed * 0.12 * authority + controls.rudder * 10 * tailAuthority;
  state.heading = (state.heading + yawRate * dt + 360) % 360;
}

function advancePosition(state, dt) {
  const angle = (state.heading - 84) * Math.PI / 180;
  const distance = state.speed * 0.514 * dt;
  state.x += Math.sin(angle) * distance;
  state.z += Math.cos(angle) * distance;
}

export function updateFlightModel(state, controls, dt) {
  const modifiers = refitFlightModifiers(state);
  updateThrottleAndStall(state, controls, dt, modifiers);
  const crew = evacueeFlightModifiers(state);
  applyTurnDynamics(state, controls, dt, modifiers);
  const margin = stallMargin(state, controls) + modifiers.stallBuffer;
  state.stall = margin < 0;
  applyLiftAndSink(state, controls, dt, modifiers);
  const drag = dragCurve(state.speed, state.bank, state.gear, state.inAsh, state.heat, modifiers);
  state.speed = clamp(state.speed - drag * state.speed * dt * 0.18 - crew.count * 0.006, 30, 280);
  advancePosition(state, dt);
  state.flightDensity = densityAtAltitude(state.altitude);
  state.liftReadout = liftCurve(state.speed, state.pitch, state.flightDensity, wingHealth(state));
  state.dragReadout = drag;
  state.flightTelemetry = flightTelemetry(state, controls);
}
