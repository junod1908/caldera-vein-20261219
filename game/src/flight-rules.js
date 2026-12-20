import { currentStage, setupStage, currentFront } from './campaign-state.js';
import { radio } from './crew-radio.js';
import { trackFeats } from './feats-44.js';
import { recordSortie } from './flight-recorder.js';
export function advanceStage(state, effects, audio) {
  const stage = currentStage(state);
  if (['seal', 'line'].includes(stage.kind) && state.stageHits < stage.required) return false;
  if (stage.kind === 'thermal' && state.thermalHold < 5) return false;
  if (['landing', 'crosswind'].includes(stage.kind)) {
    const gradedLanding = ['SMOOTH', 'FIRM', 'HARD'].includes(state.landingGrade);
    if (!gradedLanding && (!state.gear || state.speed > 110 || state.altitude > 90 || Math.abs(state.heading - 84) > 24)) return false;
    if (!state.landingGrade) state.stats.landings++;
  }
  if (stage.kind === 'rescue') {
    if (!state.gear || state.speed > 130 || state.altitude > 650) return false;
    state.stats.rescues++;
  }
  if (stage.kind === 'coolant' && state.stats.coolantUsed === 0) return false;
  if (stage.kind === 'night' && Math.abs(state.altitude - stage.altitude) > 300) return false;
  state.score += stage.reward;
  state.credits += 600 + currentFront(state).id * 200;
  state.integrity = Math.min(100, state.integrity + 4);
  state.parts.leftWing = Math.min(100, state.parts.leftWing + 2);
  state.parts.rightWing = Math.min(100, state.parts.rightWing + 2);
  state.completedStages.push(stage.id);
  if (state.stageIndex === 0) { state.stageIndex = 1; setupStage(state); }
  else {
    state.stats.completed++;
    recordSortie(state);
    if ((state.sortie - 1) % 4 === 3) state.sealedFronts.push(currentFront(state).id);
    if (state.sortie === 24) { endCampaign(state, 'win', 'VEIN SEALED'); audio.tone('win', state.muted); }
    else { state.sortie++; state.stageIndex = 0; state.screen = 'hangar'; state.staged = true; }
  }
  trackFeats(state);
  effects.fire('medium', 'STAGE COMPLETE', 640, 367);
  audio.tone('seal', state.muted);
  radio(state, 'pilot', 'Good stitch. The rim is holding.');
  return true;
}
export function endCampaign(state, outcome, reason) {
  state.outcome = outcome; state.reason = reason; state.screen = 'ending';
  if (outcome === 'win') state.score += 24000;
  trackFeats(state);
}
export function openDecision(state) {
  if (state.decisionShown || state.stageTime < 14) return;
  state.decisionShown = true;
  const fronts = window.__caldera.data.VENT_FRONTS;
  const offset = fronts.findIndex(front => front.name === currentFront(state).name) * 2;
  state.decision = (state.sortie * 3 + state.stageIndex + offset) % window.__caldera.data.DECISIONS.length;
}
