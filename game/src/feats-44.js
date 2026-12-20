const FEAT_TRACKS = [
  ['seals', [1, 3, 6, 12, 18, 24, 30, 36], ['First Stitch', 'Vein Reader', 'Six Sparks', 'Seamstress', 'Deep Stitch', 'Caldera Mason', 'Lava Locksmith', 'Silent Heart']],
  ['thermalSeconds', [5, 15, 30, 60, 90, 120], ['Free Altitude', 'Heat Borrower', 'Rising Debt', 'Column Rider', 'Sunward', 'Thermal Veteran']],
  ['landings', [1, 2, 3, 4], ['Ash Wheels', 'Rim Regular', 'Soft Touch', 'Runway Keeper']],
  ['evacueesDelivered', [1, 4, 8, 12], ['One More Seat', 'Rim Guardian', 'Pod Collector', 'No One Below']],
  ['completed', [1, 4, 8, 12, 16, 20, 24, 32], ['First Return', 'Crown Closed', 'Choir Quiet', 'Sulphur Still', 'Cathedral Hushed', 'Glass Unbroken', 'Vein Sealed', 'Second Watch']],
  ['refits', [1, 3, 6, 12, 24, 36], ['Grease Hands', 'Tinkerer', 'New Airframe', 'Workshop Regular', 'Master Mechanic', 'Perfect Machine']],
  ['decisions', [1, 3, 6, 9], ['A Pilot Chooses', 'Hard Bargain', 'Heat or Hunger', 'Captain’s Burden']],
  ['score', [10000, 30000, 60000, 120000], ['Ember Ledger', 'Cinder Fortune', 'Gold in the Ash', 'Caldera Legend']]
];
export const FEATS = FEAT_TRACKS.flatMap(([metric, levels, names]) => levels.map((threshold, index) => ({
  id: `${metric}-${threshold}`, name: names[index], metric, threshold,
  condition: `${metric} ≥ ${threshold}`
})));
export function trackFeats(state) {
  for (const feat of FEATS) {
    const value = feat.metric === 'score' ? state.score : (state.stats[feat.metric] || 0);
    if (value >= feat.threshold && !state.feats.includes(feat.id)) state.feats.push(feat.id);
  }
}
