export const PALETTE = Object.freeze({
  ink: '#15151d', panel: '#1c1c26', steel: '#393540', smoke: '#635363',
  bone: '#fff0cf', muted: '#c4ada0', orange: '#ff782f', lava: '#f33925',
  gold: '#ffd45f', green: '#b9c988', night: '#252332', rim: '#40343b'
});
export const TITLE = 'CALDERA VEIN: 24 Sorties, 48 Stages, 6 Fronts, 36 Cockpit Refits, 44 Feats — Fuel, Damage & Thermal Decisions Over a Lava Lake';
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const lerp = (a, b, t) => a + (b - a) * t;
