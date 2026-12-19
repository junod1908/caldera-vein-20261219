import { currentFront, currentStage } from './campaign-state.js';

export const CREW = {
  pilot: { name: 'MARA / PILOT', line: 'One more stitch. Bring us home.' },
  spotter: { name: 'IVO / THERMAL SPOTTER', line: 'Gold air is free altitude. Watch your heat shield.' },
  mechanic: { name: 'SOL / MECHANIC', line: 'Your left spar remembers every hot turn.' },
  dispatcher: { name: 'ADA / RIM DISPATCH', line: 'Seal the vein before the clock runs out.' }
};

const FRONT_LINES = {
  0: ['Basalt Gate is opening. Keep the runway in sight.', 'The first wall is black glass. Give it room.'],
  1: ['Cinder Crown is moving. Stitch the crack before pressure climbs.', 'Crown wind is crossing the ring. Bank early.'],
  2: ['Ember Shelf is shedding rock. Stay above the orange shelf.', 'Shelf vents are hot but predictable.'],
  3: ['Ash Choir is blind today. Trust the instruments.', 'Ash Choir turbulence is building on the left wing.'],
  4: ['Fumarole Teeth are biting through the rim.', 'The teeth reward a patient throttle hand.'],
  5: ['The Vein Sea is awake. This is the final stitch.', 'Six fronts, one caldera. Make the approach clean.']
};

const EVENT_LINES = {
  sortie_start: ['Fresh airframe, fresh line. Keep it smooth.', 'Launch is clean. Take the first thermal on the west wall.'],
  thermal_enter: ['Gold air under the belly. Hold the bank and climb.', 'Column caught. Trade heat for height with care.'],
  thermal_exit: ['Thermal falling away. Find the next gold edge.', 'Out of the lift. Settle the nose before the ring.'],
  seal_hit: ['That was a clean stitch. Pressure is dropping.', 'Vein sealed. The ring is opening another line.'],
  seal_miss: ['Pod missed the ring. Reset your approach.', 'No seal. Keep the target centered next pass.'],
  damage: ['I see the wing flicker. Ease the turn.', 'The airframe is talking. Give the damaged side less load.'],
  heat: ['Shield is cooking. Vent coolant before the redline.', 'Heat is climbing. A cool column buys you time.'],
  landing: ['Gear down, speed under one-ten. Let the runway come to you.', 'Final approach. Small corrections only.'],
  stage_complete: ['Good stitch. The rim is holding.', 'Stage complete. Turn toward the next front.'],
  eruption: ['Pressure has crossed the line. Break for the rim now.', 'The caldera is going. Get the aircraft clear.']
};

function pick(lines, state, salt = 0) {
  const index = Math.abs(Math.floor((state.seed + state.time * 10 + salt) % lines.length));
  return lines[index];
}

export function contextualLine(state, event = 'sortie_start') {
  const front = currentFront(state);
  const stage = currentStage(state);
  const lines = EVENT_LINES[event] || [CREW.pilot.line];
  const frontLines = FRONT_LINES[front.id] || [];
  const suffix = event === 'sortie_start' && frontLines.length ? ` ${pick(frontLines, state, stage?.id || 0)}` : '';
  return pick(lines, state, front.id + (stage?.id || 0)) + suffix;
}

export function radioForEvent(state, event, who = 'pilot') {
  radio(state, who, contextualLine(state, event));
  state.lastRadioEvent = { event, at: state.time, front: currentFront(state).id };
}

export function radioPriority(event) {
  if (['eruption', 'damage', 'heat'].includes(event)) return 'urgent';
  if (['seal_hit', 'stage_complete', 'landing'].includes(event)) return 'success';
  return 'routine';
}

export function radioCue(state, event, who = 'pilot') {
  const priority = radioPriority(event);
  const last = state.lastRadioEvent;
  if (last && last.event === event && state.time - last.at < (priority === 'urgent' ? 2 : 5)) return false;
  radioForEvent(state, event, who);
  state.radio.priority = priority;
  state.radio.icon = priority === 'urgent' ? '!' : priority === 'success' ? '◆' : '·';
  return true;
}

export function radioContext(state) {
  return {
    front: currentFront(state).name,
    stage: currentStage(state).name,
    priority: state.radio?.priority || 'none',
    line: state.radio?.line || CREW.pilot.line
  };
}

export function radio(state, who, message) {
  const crew = CREW[who] || CREW.pilot;
  state.radio = { name: crew.name, line: message || crew.line, until: state.time + 8 };
}

export function radioStatus(state) {
  if (!state.radio || state.time > state.radio.until) return null;
  return { ...state.radio, remaining: state.radio.until - state.time };
}
