export const CREW = {
  pilot: { name: 'MARA / PILOT', line: 'One more stitch. Bring us home.' },
  spotter: { name: 'IVO / THERMAL SPOTTER', line: 'Gold air is free altitude. Watch your heat shield.' },
  mechanic: { name: 'SOL / MECHANIC', line: 'Your left spar remembers every hot turn.' },
  dispatcher: { name: 'ADA / RIM DISPATCH', line: 'Seal the vein before the clock runs out.' }
};
export function radio(state, who, message) {
  state.radio = { name: CREW[who].name, line: message || CREW[who].line, until: state.time + 8 };
}
