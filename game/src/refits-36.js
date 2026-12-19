const REFIT_FAMILIES = [
  { system: 'ENGINE', key: 'engine', effect: 'thrust', amount: 5, unit: '% thrust', names: ['Clean Injectors', 'Ceramic Plugs', 'Twin Turbines', 'Ram Intake', 'Hot Core', 'Heart Engine'] },
  { system: 'WING', key: 'wing', effect: 'handling', amount: 4, unit: '% control', names: ['Spar Sleeves', 'Vortex Tips', 'Rim Flaps', 'Torsion Box', 'Split Ailerons', 'Ashwing Kit'] },
  { system: 'SHIELD', key: 'shield', effect: 'cooling', amount: 7, unit: '% cooling', names: ['Basalt Skin', 'Ceramic Belly', 'Heat Tiles', 'Cold Lattice', 'Radiant Foil', 'Sunshield'] },
  { system: 'TANK', key: 'tank', effect: 'capacity', amount: 10, unit: ' fuel', names: ['Baffle Tank', 'Rim Bladder', 'Wing Cells', 'Reserve Feed', 'Deep Tanks', 'Long Haul'] },
  { system: 'AVIONICS', key: 'avionics', effect: 'accuracy', amount: 6, unit: '% accuracy', names: ['Drop Sight', 'Wind Reader', 'Ash Radar', 'Vein Tracker', 'Heat Mapper', 'Perfect Line'] },
  { system: 'CREW', key: 'crew', effect: 'repair', amount: 5, unit: '% field repair', names: ['Tool Roll', 'Patch Team', 'Vent Training', 'Rim Medics', 'Night Shift', 'Veteran Crew'] }
];
export const REFITS = REFIT_FAMILIES.flatMap(family => family.names.map((name, i) => ({
  id: `${family.key}-${i + 1}`, name, system: family.system,
  tier: i + 1, cost: 700 + i * 650, effect: family.effect,
  amount: family.amount, description: `+${family.amount}${family.unit}`
})));
export function buyRefit(state, id) {
  const refit = REFITS.find(item => item.id === id);
  if (state.screen !== 'hangar' || !refit || state.owned.includes(id) || state.credits < refit.cost) return false;
  state.credits -= refit.cost;
  state.owned.push(id);
  state.upgrades[refit.effect] += refit.amount;
  state.stats.refits++;
  if (refit.effect === 'capacity') state.fuel += refit.amount;
  if (refit.effect === 'repair') Object.keys(state.parts).forEach(part => state.parts[part] = Math.min(100, state.parts[part] + refit.amount));
  return true;
}
