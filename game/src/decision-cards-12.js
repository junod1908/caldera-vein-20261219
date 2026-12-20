import { commitCrewRisk } from './evacuee-lift.js';
const choice = (label, effect) => ({ label, effect });
export const DECISIONS = [
  { name: 'THE PRICE OF ALTITUDE', options: [choice('RIDE THERMAL  +0 FUEL / +18% DAMAGE', { damage: 18, altitude: 500, heat: 18 }), choice('COLD CLIMB  −22 FUEL / +500 FT', { fuel: -22, altitude: 500 })] },
  { name: 'TWO OPEN VEINS', options: [choice('TOWN CRACK  +8 INTEGRITY / −15 FUEL', { integrity: 8, fuel: -15 }), choice('VENT CRACK  +35 SEC / +12 HEAT', { clock: 35, heat: 12 })] },
  { name: 'ASH CURTAIN', options: [choice('BURN CLEAR  −18 FUEL / −12 HEAT', { fuel: -18, heat: -12 }), choice('THREAD ASH  +14% DAMAGE / +20 SEC', { damage: 14, clock: 20 })] },
  { name: 'LAST COOLANT', options: [choice('VENT NOW  −30 HEAT / −1 COOLANT', { heat: -30, coolant: -1 }), choice('SAVE IT  +10 HEAT / +8 FUEL', { heat: 10, fuel: 8 })] },
  { name: 'RIM DISTRESS', options: [choice('DIVERT  −25 SEC / +12 INTEGRITY', { clock: -25, integrity: 12 }), choice('SEND POD  −2 PODS / +15 SEC', { sealant: -2, clock: 15 })] },
  { name: 'CRACK IN THE SHIELD', options: [choice('FIELD PATCH  −30 SEC / +15% HULL', { clock: -30, damage: -15 }), choice('FLY HOT  +15 HEAT / +10 FUEL', { heat: 15, fuel: 10 })] },
  { name: 'CROSSWIND WINDOW', options: [choice('WAIT  −20 SEC / −15 HEAT', { clock: -20, heat: -15 }), choice('COMMIT  +8% DAMAGE / +500 SCORE', { damage: 8, score: 500 })] },
  { name: 'THE LONG WAY HOME', options: [choice('SAFE RIM  −20 FUEL / −20 HEAT', { fuel: -20, heat: -20 }), choice('HOT SHORTCUT  +20 HEAT / +30 SEC', { heat: 20, clock: 30 })] },
  { name: 'SEALANT LEAK', options: [choice('ISOLATE  −2 PODS / +10% HULL', { sealant: -2, damage: -10 }), choice('PRESSURISE  −12 FUEL / +1 POD', { fuel: -12, sealant: 1 })] },
  { name: 'GHOST BEACON', options: [choice('FOLLOW  −15 SEC / +800 SCORE', { clock: -15, score: 800 }), choice('CLIMB  −12 FUEL / +400 FT', { fuel: -12, altitude: 400 })] },
  { name: 'A VERY HOT ENGINE', options: [choice('COOL DIVE  −350 FT / −25 HEAT', { altitude: -350, heat: -25 }), choice('HOLD LINE  +12% DAMAGE / +20 SEC', { damage: 12, clock: 20 })] },
  { name: 'SEAL OR LIFT / RIM CREW', options: [choice('SEAL NOW  +6000 SCORE / 3 CREW AT RISK', { score: 6000, crewRisk: 3 }), choice('LIFT CREW FIRST  −18 FUEL / −55 SEC', { fuel: -18, clock: -55, liftPriority: 1 })] }
];
export function chooseDecision(state, index) {
  if (state.decision === null) return false;
  const selected = DECISIONS[state.decision].options[index];
  if (!selected) return false;
  for (const [key, value] of Object.entries(selected.effect)) {
    if (key === 'crewRisk') { commitCrewRisk(state, value); continue; }
    if (key === 'liftPriority') { state.evacueeLift.priority = true; state.evacueePriority = true; continue; }
    if (key === 'damage') {
      for (const part of Object.keys(state.parts)) state.parts[part] = Math.max(0, Math.min(100, state.parts[part] - value));
    } else state[key] += value;
  }
  state.fuel = Math.max(0, Math.min(100 + state.upgrades.capacity, state.fuel));
  state.integrity = Math.min(100, state.integrity);
  state.coolant = Math.max(0, state.coolant);
  state.sealant = Math.max(0, state.sealant);
  state.stats.decisions++;
  state.decision = null;
  return selected.label;
}
