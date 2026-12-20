import { SORTIES } from './sorties-24.js';
import { STAGES } from './stages-48.js';
import { VENT_FRONTS } from './vent-fronts-6.js';
import { REFITS } from './refits-36.js';
import { FEATS } from './feats-44.js';
import { DECISIONS } from './decision-cards-12.js';
import { DAMAGE_PARTS } from './fuel-heat-damage.js';
import { EVACUEES } from './evacuee-lift.js';
import { SEASON_ENTRIES } from './flight-recorder.js';
export function validate() {
  const result = {
    sorties: SORTIES.length, stages: STAGES.length, fronts: VENT_FRONTS.length,
    refits: REFITS.length, feats: FEATS.length, decisions: DECISIONS.length,
    damageParts: DAMAGE_PARTS.length, evacuees: EVACUEES.length, recorderEntries: SEASON_ENTRIES.length,
    stageKinds: [...new Set(STAGES.map(stage => stage.kind))].length,
    sortiesHaveTwoStages: SORTIES.every(sortie => sortie.stageIds.length === 2),
    allStagesUnique: new Set(STAGES.map(stage => stage.id)).size === STAGES.length,
    pass: SORTIES.length === 24 && STAGES.length === 48 && VENT_FRONTS.length === 6 &&
      REFITS.length === 36 && FEATS.length === 44 && DECISIONS.length === 12 &&
      DAMAGE_PARTS.length === 6 && EVACUEES.length === 12 && SEASON_ENTRIES.length === 24 && new Set(STAGES.map(stage => stage.kind)).size >= 6
  };
  if (!result.pass) throw new Error('Caldera Vein data count validation failed: ' + JSON.stringify(result));
  return result;
}
