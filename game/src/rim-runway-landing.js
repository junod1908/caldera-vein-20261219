import { clamp } from './palette-poster.js';
import { deliverEvacuees } from './evacuee-lift.js';

export const RUNWAY_HEADING = 84;

export function runwayTelemetry(state) {
  const runway = state.runway || { x: 0, z: state.z + 2200, heading: RUNWAY_HEADING };
  const range = Math.hypot(state.x - runway.x, state.z - runway.z);
  const headingError = Math.abs(((state.heading - runway.heading + 540) % 360) - 180);
  return { runway, range, headingError, descent: state.sink, speed: state.speed };
}

export function gradeRunwayLanding(state) {
  const t = runwayTelemetry(state);
  const aligned = t.headingError <= 14 && Math.abs(state.x - t.runway.x) <= 125;
  const smooth = aligned && state.gear && t.speed >= 62 && t.speed <= 108 && t.descent >= -12 && t.descent <= 30 && state.altitude <= 80;
  const firm = aligned && state.gear && t.speed >= 55 && t.speed <= 126 && t.descent >= -22 && t.descent <= 48 && state.altitude <= 120;
  const hard = aligned && state.gear && t.speed <= 155 && state.altitude <= 155;
  if (smooth) return { grade: 'SMOOTH', score: 3200, telemetry: t };
  if (firm) return { grade: 'FIRM', score: 1800, telemetry: t };
  if (hard) return { grade: 'HARD', score: 500, telemetry: t };
  return { grade: 'CRASH', score: 0, telemetry: t };
}

export function tryRunwayLanding(state) {
  if (state.landingGrade || state.screen !== 'flight') return null;
  const telemetry = runwayTelemetry(state);
  if (telemetry.range > 180 || state.altitude > 155) return null;
  const result = gradeRunwayLanding(state);
  state.landingGrade = result.grade;
  state.lastLandingGrade = result.grade;
  state.landingTelemetry = result.telemetry;
  if (result.grade === 'CRASH') {
    state.integrity = Math.max(0, state.integrity - 32);
    state.reason = 'RUNWAY 09 / HARD IMPACT';
    return result;
  }
  state.stats.landings++;
  state.score += result.score;
  state.lastLandingScore = result.score;
  state.deliveredThisLanding = deliverEvacuees(state);
  return result;
}

export function resetRunway(state) {
  state.runway = { x: 0, z: state.z + 2200, heading: RUNWAY_HEADING };
  state.landingGrade = '';
  state.landingTelemetry = null;
  state.deliveredThisLanding = 0;
}

export function runwayApproach(state) {
  const t = runwayTelemetry(state);
  return {
    distance: Math.round(t.range),
    heading: Math.round(t.headingError),
    speed: Math.round(t.speed),
    altitude: Math.round(state.altitude),
    safe: t.headingError <= 14 && t.speed <= 108 && state.gear
  };
}
