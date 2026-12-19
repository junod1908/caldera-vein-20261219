import { SORTIES } from './sorties-24.js';
export const GOALS = {
  seal: { name: 'SEAL THE VEIN', hint: 'SPACE • release inside 280 m / 180–1,600 ft', altitude: 900 },
  thermal: { name: 'RIDE THE THERMAL', hint: 'Idle throttle • hold the gold column for 5 seconds', altitude: 1200 },
  coolant: { name: 'COOLANT RUN', hint: 'F • vent coolant inside 300 m of the ring', altitude: 800 },
  landing: { name: 'ASH RUNWAY', hint: 'G gear • under 110 kt / sink below 12 ft/s / heading 084°', altitude: 35 },
  rescue: { name: 'RIM RESCUE', hint: 'G gear • below 650 ft / under 130 kt / within 200 m', altitude: 450 },
  night: { name: 'NIGHT VENT RUN', hint: 'Cross the signal ring within 300 ft of its altitude', altitude: 1100 },
  crosswind: { name: 'CROSSWIND LANDING', hint: 'G gear • heading 084° ± 18° / under 110 kt', altitude: 35 },
  line: { name: 'SEALANT STITCH', hint: 'SPACE • two accurate pods along the glowing vein', altitude: 750 }
};
const ROUTES = ['seal', 'thermal', 'coolant', 'landing', 'rescue', 'night', 'crosswind', 'line'];
export const STAGES = SORTIES.flatMap((sortie, index) => [0, 1].map(half => {
  const kind = index === 23 ? (half === 0 ? 'thermal' : 'seal') : ROUTES[(index * 2 + half) % ROUTES.length];
  return {
    id: index * 2 + half + 1, sortie: sortie.id, front: sortie.front, kind,
    ...GOALS[kind], targetX: 0, distance: 1100 + half * 150,
    required: kind === 'line' ? 2 : 1, reward: 2500 + sortie.front * 700
  };
}));
