# CALDERA VEIN: 24 Sorties, 48 Stages, 6 Fronts, 36 Cockpit Refits, 44 Feats — Fuel, Damage & Thermal Decisions Over a Lava Lake

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/junod1908/caldera-vein-20261219/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/junod1908/caldera-vein-20261219/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)


Ride rising thermal columns inside an active caldera to gain free altitude. The heat you borrow cooks the aircraft: spend fuel on a cold climb, or take damage in the updraft, while six vent fronts race toward eruption. Seal the glowing cracks before pressure wins.

## Campaign scale

The campaign data contains 24 named sorties over six named vent fronts. Each sortie has two stages (48 total) drawn from eight goal types: seal a vein, ride a thermal, coolant run, ash runway landing, rim rescue, night vent run, crosswind landing, and sealant stitch. The hangar tracks 36 buyable refits across six systems, 44 live feats, and 12 consequence cards. Six airframe parts have separate damage values.

The final sortie seals the Heart Vein. A sortie can also end early when the aircraft is lost, the tanks run dry, or the front clock expires.

## Play

Open game/index.html through a local static server. From the repository root, run node serve.ts and visit http://localhost:8080.

- **W / S** — throttle up/down
- **Up / Down** — pitch; **Left / Right** or **A / D** — bank
- **Q / E** — rudder; mouse position over the flight view gives pitch input
- **Space** — drop a sealant pod over a crack ring
- **F** — coolant vent; **G** — landing gear
- **C** — chase/cockpit view; **P** or **Escape** — pause; **M** — mute
- **1 / 2** — choose a flight decision; **Enter** — launch/confirm; **R** — restart an ending

A slow approach and a clean bank help the pod land inside a crack. Thermal lift is strongest at idle, but increases heat. Use ?seed=7 for a deterministic run, or ?shot=cover, cockpit, hangar, and debrief for the four presentation states.

## Structure

game/src/ is split by job: sorties-24.js, vent-fronts-6.js, stages-48.js, refits-36.js, feats-44.js, and decision-cards-12.js hold counted campaign data. campaign-state.js, flight-model.js, throttle-and-stall.js, thermal-columns.js, sealant-drop.js, fuel-heat-damage.js, and eruption-clock.js handle simulation. terrain-caldera.js, cover-scene.js, aircraft-hero.js, chase-camera.js, and cockpit-gauges.js render the world and aircraft. hud-instruments.js, minimap-caldera.js, hangar-turnaround.js, screens-title.js, and debrief-endings.js draw the screens. controls.js, audio-engine.js, juice-particles.js, and validator.js handle input, sound, feedback, and the campaign data check.
