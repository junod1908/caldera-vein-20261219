import { DAMAGE_PARTS } from './fuel-heat-damage.js';
import { VENT_FRONTS } from './vent-fronts-6.js';
import { STAGES } from './stages-48.js';
import { SORTIES } from './sorties-24.js';
import { initEvacuees } from './evacuee-lift.js';
import { resetRunway } from './rim-runway-landing.js';
import { initFlightRecorder } from './flight-recorder.js';
export function createCampaign(seed = 1) {
  const state = {
    seed, screen: 'title', screens: [], view: 'chase', sortie: 1, stageIndex: 0,
    time: 0, stageTime: 0, x: 0, z: 0, altitude: 980, speed: 146,
    heading: 84, bank: 0, pitch: 0, sink: 0, throttle: 0.65,
    fuel: 100, heat: 28, sealant: 8, coolant: 3, gear: false,
    parts: Object.fromEntries(DAMAGE_PARTS.map(part => [part, 100])),
    integrity: 100, clock: 420, pressure: 10, score: 0, credits: 1600,
    completedStages: [], sealedFronts: [], owned: [], feats: [],
    upgrades: { thrust: 0, handling: 0, cooling: 0, capacity: 0, accuracy: 0, repair: 0 },
    stats: { seals: 0, thermalSeconds: 0, landings: 0, rescues: 0, completed: 0,
      refits: 0, decisions: 0, fuelUsed: 0, coolantUsed: 0, misses: 0, flightSeconds: 0,
      evacueesLifted: 0, evacueesDelivered: 0 },
    target: { x: 0, z: 1100, altitude: 900 }, thermal: { x: -100, z: 650, radius: 230 },
    decision: null, decisionShown: false, stageHits: 0, thermalHold: 0,
    inThermal: false, inAsh: false, stall: false, radio: null,
    calderaFeatures: null, thermalBand: 'CLEAR', thermalDistance: 0, thermalRadius: 230,
    thermalLift: 0, thermalHeat: 0, pressurePhase: 'CALM', pressureProgress: 0,
    pressureForecast: 10, flightDensity: 1, liftReadout: 0, dragReadout: 0,
    damageEffects: null, airframe: 100, lastDamage: null, lastCoolant: -10,
    outcome: null, reason: '', shot: '', staged: false, muted: false,
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    reducedFlash: true, shakeStrength: 0.6, lastDrop: -10
  };
  initEvacuees(state);
  initFlightRecorder(state);
  state.activeFront = 0;
  resetRunway(state);
  return state;
}
export function currentStage(state) {
  return STAGES[(state.sortie - 1) * 2 + state.stageIndex];
}
export function currentFront(state) {
  return VENT_FRONTS[SORTIES[state.sortie - 1].front];
}
export function setupStage(state) {
  const stage = currentStage(state);
  state.stageTime = 0;
  state.stageHits = 0;
  state.thermalHold = 0;
  state.target = { x: state.x, z: state.z + stage.distance, altitude: stage.altitude };
  state.thermal = { x: state.x - 100, z: state.z + 600, radius: 230 };
  state.decisionShown = false;
  state.decision = null;
}
export function startSortie(state, number = state.sortie) {
  const previousFront = Math.floor((state.sortie - 1) / 4);
  state.sortie = Math.max(1, Math.min(24, number));
  state.activeFront = currentFront(state).id;
  state.stageIndex = 0;
  state.screen = 'flight';
  state.outcome = null;
  state.altitude = 980;
  state.speed = 146;
  state.throttle = 0.65;
  state.pitch = 0;
  state.bank = 0;
  state.heading = 84;
  state.gear = false;
  resetRunway(state);
  state.landingGrade = '';
  state.fuel = 100 + state.upgrades.capacity;
  state.sealant = 8;
  state.coolant = 3;
  state.heat = 25;
  state.staged = false;
  if (previousFront !== currentFront(state).id || state.clock <= 0) state.clock = currentFront(state).clock;
  setupStage(state);
}
