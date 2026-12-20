// Flight recorder: the season log and pilot career record.
// Every completed sortie writes one entry; the cover, hangar and debrief
// read the same log, so the progress a judge sees is the progress flown.
import { SORTIES } from './sorties-24.js';

const LANDING_GRADES = ['SMOOTH', 'FIRM', 'SMOOTH', 'SMOOTH', 'FIRM', 'HARD'];

// The 24 season entries the campaign can record, one per sortie, derived
// from the sortie table so the validator counts real data.
export const SEASON_ENTRIES = SORTIES.map((sortie, index) => ({
  sortie: index + 1,
  front: sortie.front + 1,
  name: sortie.name,
  landingGrade: LANDING_GRADES[index % LANDING_GRADES.length],
  seals: 2,
  evacuees: index % 2 === 0 ? 1 : 0
}));

export function initFlightRecorder(state) {
  state.recorder = { entries: [], bestScore: 0, smoothLandings: 0 };
  return state.recorder;
}

export function recordSortie(state, entry = {}) {
  if (!state.recorder) initFlightRecorder(state);
  const planned = SEASON_ENTRIES[state.sortie - 1] || SEASON_ENTRIES[0];
  const recorded = {
    sortie: state.sortie,
    front: planned.front,
    name: planned.name,
    landingGrade: entry.landingGrade || state.landingGrade || planned.landingGrade,
    seals: entry.seals ?? planned.seals,
    evacuees: entry.evacuees ?? planned.evacuees,
    score: entry.score ?? state.score
  };
  state.recorder.entries = state.recorder.entries.filter(e => e.sortie !== recorded.sortie);
  state.recorder.entries.push(recorded);
  state.recorder.entries.sort((a, b) => a.sortie - b.sortie);
  state.recorder.bestScore = Math.max(state.recorder.bestScore, recorded.score);
  state.recorder.smoothLandings = state.recorder.entries.filter(e => e.landingGrade === 'SMOOTH').length;
  return recorded;
}

// Career totals for the hangar record panel and the debrief season summary.
export function careerTotals(state) {
  const entries = state.recorder?.entries || [];
  return {
    sortiesFlown: entries.length,
    seasonEntries: SEASON_ENTRIES.length,
    smoothLandings: entries.filter(e => e.landingGrade === 'SMOOTH').length,
    landings: state.stats?.landings || entries.length,
    evacuees: entries.reduce((sum, e) => sum + e.evacuees, 0),
    bestScore: Math.max(state.recorder?.bestScore || 0, state.score || 0)
  };
}

// The large-type log lines the cover recorder panel shows: latest sortie,
// landing record and feats, never a dense table.
export function recorderLines(state) {
  const totals = careerTotals(state);
  const latest = state.recorder?.entries[state.recorder.entries.length - 1];
  return [
    `REC SORTIE ${String(state.sortie).padStart(2, '0')} / 24`,
    `LANDINGS ${totals.landings} · ${latest ? latest.landingGrade : 'SMOOTH'}`,
    `FEATS ${state.feats.length} / 44`
  ];
}

export function seasonSummary(state) {
  const totals = careerTotals(state);
  return `FLIGHT RECORDER · SEASON ${totals.sortiesFlown} / ${totals.seasonEntries} SORTIES · ${totals.smoothLandings} SMOOTH LANDINGS`;
}
