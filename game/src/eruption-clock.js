import { currentFront } from './campaign-state.js';
import { airframe } from './fuel-heat-damage.js';

export const PRESSURE_PHASES = [
  { name: 'CALM', min: 0, max: 30, multiplier: 0.68, color: '#8fb28c' },
  { name: 'RUMBLE', min: 30, max: 58, multiplier: 1, color: '#d8ad61' },
  { name: 'SURGE', min: 58, max: 80, multiplier: 1.35, color: '#ef7b48' },
  { name: 'BREAKOUT', min: 80, max: 101, multiplier: 1.9, color: '#ff5148' }
];

export function pressurePhase(pressure) {
  return PRESSURE_PHASES.find(phase => pressure >= phase.min && pressure < phase.max) || PRESSURE_PHASES[3];
}

export function phaseProgress(pressure) {
  const phase = pressurePhase(pressure);
  return Math.max(0, Math.min(1, (pressure - phase.min) / (phase.max - phase.min)));
}

export function pressureForecast(state, seconds = 30) {
  const front = currentFront(state);
  const phase = pressurePhase(state.pressure);
  const rate = front.pressure * 0.11 * phase.multiplier;
  return Math.min(100, state.pressure + rate * seconds);
}

export function pressureBandColor(state) {
  return pressurePhase(state.pressure).color;
}

export function clockAdvice(state) {
  const phase = pressurePhase(state.pressure);
  if (state.clock < 45) return 'RIM WINDOW CLOSING';
  if (phase.name === 'BREAKOUT') return 'BREAKOUT / ABORT SEAL';
  if (phase.name === 'SURGE') return 'SURGE / COMMIT APPROACH';
  if (state.pressureForecast > 80) return 'SURGE IN 30 SEC';
  return 'PRESSURE STABLE';
}

export function eruptionEvent(state) {
  const phase = pressurePhase(state.pressure);
  return { phase: phase.name, color: phase.color, progress: phaseProgress(state.pressure), advice: clockAdvice(state) };
}

function applyPressureDamage(state, dt, phase) {
  if (phase.name === 'SURGE') state.integrity = Math.max(0, state.integrity - dt * 0.12);
  if (phase.name === 'BREAKOUT') state.integrity = Math.max(0, state.integrity - dt * 0.32);
}

export function updateEruptionClock(state, dt) {
  const front = currentFront(state);
  const phaseBefore = pressurePhase(state.pressure);
  state.clock = Math.max(0, state.clock - dt);
  const phaseRate = phaseBefore.multiplier;
  state.pressure = Math.min(100, state.pressure + front.pressure * dt * 0.11 * phaseRate);
  state.pressurePhase = pressurePhase(state.pressure).name;
  state.pressureProgress = phaseProgress(state.pressure);
  state.pressureForecast = pressureForecast(state, 30);
  state.pressureBandColor = pressureBandColor(state);
  state.clockAdvice = clockAdvice(state);
  state.eruptionEvent = eruptionEvent(state);
  applyPressureDamage(state, dt, pressurePhase(state.pressure));
  if (airframe(state) <= 0.1) return 'AIRFRAME LOST';
  if (state.fuel <= 0) return 'DRY TANKS';
  if (state.clock <= 0 || state.integrity <= 0) return 'ERUPTION';
  return null;
}
