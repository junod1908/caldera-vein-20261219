export const EVACUEES = [
  ['Nera Vale', 0], ['Tomas Rook', 0], ['Ilya Moss', 1], ['Pia Sable', 1],
  ['Oren Pike', 2], ['Lio Ash', 2], ['Mara Quill', 3], ['Juno Flint', 3],
  ['Sena Kest', 4], ['Bram Coal', 4], ['Veya Thorn', 5], ['Kio Glass', 5]
].map(([name, front], index) => ({
  id: index + 1, name, front, x: (index % 6 - 2.5) * 170, z: 520 + Math.floor(index / 6) * 720, altitude: 42, status: 'waiting'
}));

export function initEvacuees(state) {
  state.evacuees = EVACUEES.map(site => ({ ...site }));
  state.evacueeLift = { lifted: [], payload: 0, delivered: 0, priority: false, lastLift: -10, nearest: null };
  state.stats.evacueesLifted = 0;
  state.stats.evacueesDelivered = 0;
}

export function evacueeFlightModifiers(state) {
  const count = state.evacueeLift?.payload || 0;
  return {
    count,
    stallSpeed: count * 7,
    fuelBurn: count * 0.018,
    climbPenalty: count * 4,
    weightLabel: count ? `CREW ${count}/12` : 'CREW 0/12'
  };
}

function distanceToSite(state, site) {
  return Math.hypot(state.x - site.x, state.z - site.z);
}

export function updateEvacueeLift(state, dt) {
  if (!state.evacuees) initEvacuees(state);
  const front = state.activeFront ?? Math.floor((state.sortie - 1) / 4);
  const waiting = state.evacuees.filter(site => site.status === 'waiting' && site.front === front);
  const nearest = waiting.reduce((best, site) => {
    const distance = distanceToSite(state, site);
    return !best || distance < best.distance ? { site, distance } : best;
  }, null);
  state.evacueeLift.nearest = nearest;
  state.evacueeRange = nearest ? nearest.distance : Infinity;
  state.evacueeSignal = nearest && nearest.distance < 170 && state.altitude < 190
    ? `WINCH RANGE / ${nearest.site.name.toUpperCase()}` : `FRONT ${String(front + 1).padStart(2, '0')} / BEACON SEARCH`;
  state.evacueeWeight = evacueeFlightModifiers(state);
  if (state.evacueeLift.payload) state.evacueeLift.sway = Math.sin(state.time * 5) * 0.5;
  return state.evacueeWeight;
}

export function attemptEvacueeLift(state) {
  if (!state.evacuees) initEvacuees(state);
  const nearest = state.evacueeLift.nearest;
  if (!nearest || nearest.distance > 170 || state.altitude > 190 || state.speed > 105) return { ok: false, reason: 'SLOW / DESCEND INTO BEACON RANGE' };
  nearest.site.status = 'lifted';
  state.evacueeLift.lifted.push(nearest.site.id);
  state.evacueeLift.payload++;
  state.stats.evacueesLifted++;
  state.stats.rescues++;
  return { ok: true, name: nearest.site.name, count: state.evacueeLift.payload };
}

export function commitCrewRisk(state, count = 3) {
  const exposed = state.evacuees.filter(site => site.status === 'waiting').slice(0, count);
  exposed.forEach(site => { site.status = 'lost'; });
  state.evacueeLift.atRisk = exposed.map(site => site.id);
  state.crewRisk = exposed.length;
  return exposed.length;
}

export function deliverEvacuees(state) {
  const payload = state.evacueeLift?.payload || 0;
  if (!payload) return 0;
  state.evacuees.filter(site => state.evacueeLift.lifted.includes(site.id)).forEach(site => { site.status = 'delivered'; });
  state.evacueeLift.delivered += payload;
  state.evacueeLift.payload = 0;
  state.stats.evacueesDelivered += payload;
  state.score += payload * 1800;
  return payload;
}

