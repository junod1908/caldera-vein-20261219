import { PALETTE as P, TITLE, clamp } from './palette-poster.js';
import { SORTIES } from './sorties-24.js';
import { STAGES } from './stages-48.js';
import { VENT_FRONTS } from './vent-fronts-6.js';
import { REFITS, buyRefit } from './refits-36.js';
import { FEATS, trackFeats } from './feats-44.js';
import { DECISIONS, chooseDecision } from './decision-cards-12.js';
import { DAMAGE_PARTS, airframe, damagePart, ventCoolant, updateFuelHeatDamage } from './fuel-heat-damage.js';
import { createCampaign, currentFront, currentStage, setupStage, startSortie } from './campaign-state.js';
import { updateFlightModel } from './flight-model.js';
import { updateThermalColumns } from './thermal-columns.js';
import { dropSealant } from './sealant-drop.js';
import { updateEruptionClock } from './eruption-clock.js';
import { drawChaseCamera } from './chase-camera.js';
import { drawFlightHud, drawCockpitHud } from './hud-instruments.js';
import { drawTitle } from './screens-title.js';
import { drawHangar } from './hangar-turnaround.js';
import { drawEnding } from './debrief-endings.js';
import { drawCoverScene } from './cover-scene.js';
import { createControls } from './controls.js';
import { createAudioEngine } from './audio-engine.js';
import { createFeedback } from './juice-particles.js';
import { advanceStage, endCampaign, openDecision } from './flight-rules.js';
import { radio, radioCue } from './crew-radio.js';
import { validate } from './validator.js';
import { attemptEvacueeLift, updateEvacueeLift } from './evacuee-lift.js';
import { tryRunwayLanding } from './rim-runway-landing.js';
import { SEASON_ENTRIES } from './flight-recorder.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const status = document.querySelector('#status');
const seed = Number(new URLSearchParams(location.search).get('seed')) || 20261219;
const state = createCampaign(seed);
const effects = createFeedback(seed);
const audio = createAudioEngine();
const clickTargets = [];
let paused = false;
let last = performance.now();
let accumulator = 0;
let shotElapsed = 0;

function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  canvas.style.width = innerWidth + 'px';
  canvas.style.height = innerHeight + 'px';
  ctx.setTransform(canvas.width / 1280, 0, 0, canvas.height / 720, 0, 0);
}
addEventListener('resize', resize);
resize();

function setStatus(message) { status.textContent = message; }
function start() {
  audio.start();
  paused = false;
  if (state.screen === 'title') {
    startSortie(state, 1);
    radio(state, 'dispatcher', 'Cinder Crown is moving. Stitch the crack before pressure climbs.');
  } else if (state.screen === 'hangar') {
    startSortie(state, state.sortie);
    radio(state, 'mechanic', 'Turnaround clear. Keep the shield below its redline.');
  }
  state.shot = '';
}
function click(x, y) {
  if (state.screen === 'title') {
    if (x > 0.03 && x < 0.48 && y > 0.52 && y < 0.7 || x > 0.85) { start(); return true; }
    return false;
  }
  if (state.screen === 'hangar') {
    const target = clickTargets.find(item => x * 1280 >= item.x && x * 1280 <= item.x + item.w && y * 720 >= item.y && y * 720 <= item.y + item.h);
    if (target) { target.action(); return true; }
  }
  if (state.screen === 'ending') {
    const target = clickTargets.find(item => x * 1280 >= item.x && x * 1280 <= item.x + item.w && y * 720 >= item.y && y * 720 <= item.y + item.h);
    if (target) { target.action(); return true; }
  }
  return false;
}
const controls = createControls(canvas, {
  drop: () => {
    const result = dropSealant(state);
    if (!result.blocked) {
      if (result.hit) { effects.fire('large', '+6000 VEIN SEALED', 640, 318); audio.tone('seal', state.muted); radioCue(state, 'seal_hit', 'spotter'); }
      else { effects.fire('small', 'POD MISSED', 640, 354); audio.tone('impact', state.muted); radioCue(state, 'seal_miss', 'spotter'); }
    }
  },
  coolant: () => { if (ventCoolant(state)) { effects.fire('small', 'COOLANT VENT', 640, 365); audio.tone('tick', state.muted); } },
  gear: () => { state.gear = !state.gear; audio.tone('tick', state.muted); },
  lift: () => {
    const result = attemptEvacueeLift(state);
    if (result.ok) { effects.fire('medium', `CREW LIFTED  ${result.count}/12`, 640, 385); audio.tone('seal', state.muted); radio(state, 'dispatcher', `${result.name} aboard. Extra weight is changing the approach.`); }
    else { effects.fire('small', result.reason, 640, 385); audio.tone('tick', state.muted); }
  },
  cockpit: () => { state.view = state.view === 'chase' ? 'cockpit' : 'chase'; },
  pause: () => { if (state.screen === 'flight') paused = !paused; },
  mute: () => { state.muted = !state.muted; },
  restart: () => { if (state.screen === 'ending') restartCampaign(); },
  decision: index => { if (chooseDecision(state, index)) { audio.tone('tick', state.muted); radio(state, 'pilot', 'Choice made. Fly the consequences.'); } },
  confirm: () => { if (state.screen === 'title' || state.screen === 'hangar') start(); else if (state.screen === 'ending') restartCampaign(); else if (state.screen === 'flight' && state.decision !== null) chooseDecision(state, 0);
    else if (state.screen === 'flight') { if (!advanceStage(state, effects, audio)) { audio.tone('alarm', state.muted); setStatus('Goal not complete. Check the stage instruction and fly the approach.'); } } },
  click,
  flight: () => state.screen === 'flight'
});

function restartCampaign() {
  const fresh = createCampaign(seed);
  Object.assign(state, fresh);
  effects.trauma = 0; effects.particles = []; effects.pops = [];
  start();
}
function retrySortie() {
  state.parts = Object.fromEntries(DAMAGE_PARTS.map(part => [part, 100]));
  state.clock = currentFront(state).clock;
  state.pressure = 10; state.integrity = 100;
  state.screen = 'flight'; startSortie(state, state.sortie);
}
function maybeShotAdvance(dt) {
  if (!state.shot) return;
  shotElapsed += dt;
  if (state.shot === 'cover') {
    state.stageTime += dt;
    if (state.decision === null && state.stageTime > 2) state.decision = 0;
  }
  if (state.shot === 'cockpit') state.view = 'cockpit';
  if (state.shot === 'hangar') state.screen = 'hangar';
  if (state.shot === 'debrief') state.screen = 'ending';
}
function tick(dt) {
  if (state.screen !== 'flight' || paused) return;
  state.time += dt;
  state.stageTime += dt;
  state.stats.flightSeconds += dt;
  const wasThermal = state.inThermal;
  updateThermalColumns(state, dt);
  if (state.inThermal !== wasThermal) radioCue(state, state.inThermal ? 'thermal_enter' : 'thermal_exit', 'spotter');
  updateFlightModel(state, controls.state, dt);
  updateEvacueeLift(state, dt);
  updateFuelHeatDamage(state, dt);
  if (state.heat > 78 && state.heat - dt * 10 <= 78) radioCue(state, 'heat', 'mechanic');
  const outcome = updateEruptionClock(state, dt);
  if (outcome) {
    endCampaign(state, 'lose', outcome);
    effects.fire('large', 'AIRFRAME LOST', 640, 330);
    audio.tone('alarm', state.muted);
    return;
  }
  const landing = tryRunwayLanding(state);
  if (landing) {
    if (landing.grade === 'CRASH') {
      effects.fire('large', 'RUNWAY 09 / CRASH', 640, 350);
      audio.tone('impact', state.muted);
      endCampaign(state, 'lose', 'RUNWAY 09 / HARD IMPACT');
    } else {
      effects.fire('medium', `RWY 09  ${landing.grade}`, 640, 350);
      audio.tone('seal', state.muted);
      radioCue(state, 'landing', 'dispatcher');
      if (['landing', 'crosswind'].includes(currentStage(state).kind)) advanceStage(state, effects, audio);
      state.landingGrade = '';
      state.runway = { x: 0, z: state.z + 2200, heading: 84 };
    }
  }
  openDecision(state);
  const stage = currentStage(state);
  if (state.stageTime > 8 && (stage.kind === 'thermal' || stage.kind === 'night')) {
    if (stage.kind === 'thermal' && state.thermalHold >= 5 || stage.kind === 'night' && Math.abs(state.altitude - stage.altitude) < 300) advanceStage(state, effects, audio);
  }
  trackFeats(state);
  audio.update(state);
}

function drawOverlay() {
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'hangar') drawHangar(ctx, state, clickTargets);
  else if (state.screen === 'ending') drawEnding(ctx, state, clickTargets);
  else {
    if (state.shot === 'cover') drawCoverScene(ctx, state, effects);
    else if (state.view === 'cockpit') drawCockpitHud(ctx, state, effects);
    else { drawChaseCamera(ctx, state, state.time, effects); drawFlightHud(ctx, state, effects); }
    if (paused) {
      ctx.fillStyle = '#11121bcf'; ctx.fillRect(0, 0, 1280, 720);
      ctx.strokeStyle = P.gold; ctx.lineWidth = 2; ctx.strokeRect(430, 235, 420, 240);
      ctx.fillStyle = '#17171f'; ctx.fillRect(432, 237, 416, 236);
      ctx.fillStyle = P.gold; ctx.font = '900 48px Arial'; ctx.textAlign = 'center'; ctx.fillText('SORTIE PAUSED', 640, 310);
      ctx.fillStyle = P.bone; ctx.font = '700 18px Arial'; ctx.fillText('P / ENTER TO RESUME  ·  C COCKPIT', 640, 361);
      ctx.fillText('SHAKE ' + Math.round(state.shakeStrength * 100) + '%  [− / +]', 640, 404);
      ctx.fillText('M MUTE  ·  ESC RESUME', 640, 439);
    }
  }
}
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  accumulator += dt;
  while (accumulator >= 1 / 60) {
    tick(1 / 60); effects.update(1 / 60); maybeShotAdvance(1 / 60);
    accumulator -= 1 / 60;
  }
  ctx.clearRect(0, 0, 1280, 720);
  clickTargets.length = 0;
  drawOverlay();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  state.shot = shot;
  state.screen = shot === 'hangar' ? 'hangar' : shot === 'debrief' ? 'ending' : 'flight';
  state.sortie = shot === 'cover' ? 24 : 24;
  state.activeFront = 5;
  state.stageIndex = shot === 'cover' ? 1 : 1;
  state.seed = seed;
  state.score = shot === 'cover' ? 186400 : 213800;
  state.stats.seals = shot === 'cover' ? 44 : 48;
  state.stats.completed = 22;
  state.credits = 24800;
  state.fuel = 61;
  state.heat = shot === 'cockpit' ? 84 : 51;
  state.parts.leftWing = 81; state.parts.rightWing = 88; state.parts.engine = 74;
  state.parts.tail = 92; state.parts.heatShield = 68; state.parts.sealantTank = 85;
  state.integrity = 67; state.pressure = 52; state.clock = 212;
  state.sortie = shot === 'cover' ? 24 : 24;
  state.stageIndex = shot === 'cover' ? 1 : 1;
  state.stageTime = 18; state.time = 38;
  state.x = 0; state.z = 890;
  state.target = { x: 0, z: 1730, altitude: 900 };
  state.thermal = { x: -140, z: 1390, radius: 230 };
  state.thermalHold = 4; state.inThermal = true;
  state.sealedFronts = shot === 'debrief' ? [0,1,2,3,4,5] : [0,1,2,3,4];
  state.feats = FEATS.slice(0, shot === 'debrief' ? 37 : 31).map(f => f.id);
  state.owned = REFITS.slice(0, 14).map(r => r.id);
  state.recorder.entries = SEASON_ENTRIES.slice(0, shot === 'debrief' ? 24 : 23).map(e => ({ ...e, score: 0 }));
  state.stats.landings = 19; state.stats.thermalSeconds = 412; state.stats.fuelUsed = 386;
  state.stats.decisions = 11; state.stats.refits = 14; state.stats.rescues = 6;
  state.decision = shot === 'cover' ? 11 : null;
  state.decisionShown = true;
  state.sealant = 3; state.coolant = 1;
  state.stats.evacueesLifted = shot === 'debrief' ? 12 : 9;
  state.stats.evacueesDelivered = shot === 'debrief' ? 12 : 0;
  state.evacueeLift.lifted = Array.from({ length: state.stats.evacueesLifted }, (_, i) => i + 1);
  state.evacueeLift.payload = shot === 'debrief' ? 0 : 9;
  state.evacueeLift.delivered = state.stats.evacueesDelivered;
  state.evacuees.forEach((site, i) => { site.status = i < state.stats.evacueesDelivered ? 'delivered' : i < state.stats.evacueesLifted ? 'lifted' : 'waiting'; });
  state.runway = { x: 0, z: state.z + 320, heading: 84 };
  state.landingGrade = shot === 'debrief' ? 'SMOOTH' : '';
  state.lastLandingScore = 3200;
  if (shot === 'hangar') state.screen = 'hangar';
  if (shot === 'debrief') { state.screen = 'ending'; state.outcome = 'win'; state.reason = 'VEIN SEALED'; }
  if (shot === 'cockpit') { state.screen = 'flight'; state.view = 'cockpit'; state.altitude = 1080; state.speed = 132; }
  shotElapsed = 0;
}

window.__caldera = {
  validate,
  state: () => state,
  data: { SORTIES, STAGES, VENT_FRONTS, REFITS, FEATS, DECISIONS, DAMAGE_PARTS, SEASON_ENTRIES },
  startSortie: number => startSortie(state, number),
  startNext: () => start(),
  dropSealant: () => dropSealant(state),
  rideThermal: () => { state.inThermal = true; state.thermalHold = 5; state.altitude += 250; state.heat += 18; },
  damage: (part, amount) => damagePart(state, part, amount),
  buyRefit: id => buyRefit(state, id),
  chooseDecision: index => chooseDecision(state, index),
  completeStage: () => advanceStage(state, effects, audio),
  win: () => { state.sealedFronts = [0,1,2,3,4,5]; state.sortie = 24; endCampaign(state, 'win', 'VEIN SEALED'); },
  lose: reason => endCampaign(state, 'lose', reason || 'AIRFRAME LOST'),
  restartCampaign,
  retrySortie,
  click: (x, y) => click(x, y),
  setPause: value => { paused = value; },
  getPaused: () => paused
};
state.seed = seed;
validate();
setStatus('Caldera Vein ready. Press Enter or click Fly. ' + TITLE);
