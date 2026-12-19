const SORTIE_NAMES = [
  'First Ember', 'The Warm Road', 'Crown Stitch', 'Cinder Closure',
  'Black Glass', 'Choir of Vents', 'Rim Courier', 'Obsidian Lock',
  'Yellow Horizon', 'Updraft Debt', 'Sulphur Relay', 'The Third Seal',
  'Cathedral Wake', 'Ash Between Wings', 'Bell of Fire', 'Quiet Cathedral',
  'Glass Crossing', 'No Cold Air', 'Meridian Rescue', 'Mirror Closure',
  'Into the Heart', 'Last Coolant', 'The Red Thread', 'One Final Vein'
];
export const SORTIES = SORTIE_NAMES.map((name, index) => ({
  id: index + 1,
  name,
  front: Math.floor(index / 4),
  reward: 1200 + index * 150,
  stageIds: [index * 2 + 1, index * 2 + 2]
}));
