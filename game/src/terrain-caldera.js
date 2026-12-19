import { PALETTE as P, clamp } from './palette-poster.js';
import { polygon, line, circle, text, seeded } from './draw-primitives.js';
import { currentStage } from './campaign-state.js';

/** Layered crater, projected basalt, lava veins and an ash shelf in one poster palette. */
export function drawCaldera(ctx, state, time) {
  const horizon = 258 + clamp(state.pitch * 90, -50, 50);
  const rng = seeded(state.seed + 44);
  const night = currentStage(state)?.kind === 'night';
  const sky = ctx.createLinearGradient(0, 0, 0, 540);
  sky.addColorStop(0, night ? '#242435' : '#493748');
  sky.addColorStop(0.45, '#a06b65');
  sky.addColorStop(1, '#ffb76b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);
  circle(ctx, 900, 205, 99, '#ffc579');
  ctx.fillStyle = '#503d4a55';
  for (let i = 0; i < 18; i++) {
    const y = 30 + i * 15;
    ctx.fillRect(rng() * 380, y, 600 + rng() * 550, 2 + rng() * 5);
  }
  const far = [[0, 370], [0, 195]];
  for (let x = 0; x <= 1280; x += 38) far.push([x, horizon - 30 - rng() * 80]);
  far.push([1280, 440]);
  polygon(ctx, far, '#61454d');
  const back = [[0, 410], [0, 245]];
  for (let x = 0; x <= 1280; x += 33) back.push([x, horizon + 16 + rng() * 50]);
  back.push([1280, 430]);
  polygon(ctx, back, '#372c39');

  const lava = ctx.createLinearGradient(0, 310, 0, 720);
  lava.addColorStop(0, '#ffbd51');
  lava.addColorStop(0.35, '#eb5429');
  lava.addColorStop(1, '#b82d2e');
  polygon(ctx, [[470, horizon + 55], [840, horizon + 55], [1280, 640], [1280, 720], [0, 720], [0, 600]], lava);
  // Depth-compressed crust rafts and branching hot veins move with forward flight.
  for (let i = 0; i < 53; i++) {
    const depth = ((i / 53 + state.z / 19000) % 1);
    const y = horizon + 90 + depth * depth * 420;
    const w = 18 + depth * 130;
    const x = 640 + (rng() - 0.5) * (400 + depth * 1400);
    polygon(ctx, [[x - w, y], [x - w * 0.3, y - 8 * depth], [x + w, y + depth * 4], [x + w * 0.6, y + 16 * depth], [x - w * 0.7, y + 12 * depth]], '#442c34', '#ffb13c', 1.3);
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    let x = 420 + i * 68;
    ctx.moveTo(x, horizon + 95);
    for (let j = 1; j < 9; j++) {
      x += (rng() - 0.5) * j * 36;
      ctx.lineTo(x, horizon + 95 + j * j * 6);
    }
    ctx.strokeStyle = i % 2 ? '#ffae38' : '#ffdf78';
    ctx.lineWidth = 2 + i % 3;
    ctx.stroke();
  }
  // Near caldera walls frame the flight corridor; no forests or water.
  polygon(ctx, [[0, 110], [66, 155], [120, 110], [166, 215], [218, 191], [265, 282], [331, 298], [391, 368], [339, 437], [200, 530], [0, 600]], '#24212d');
  polygon(ctx, [[0, 140], [75, 213], [128, 174], [169, 285], [218, 256], [265, 341], [334, 376], [160, 430], [0, 500]], '#3e3039');
  polygon(ctx, [[1280, 117], [1216, 169], [1161, 127], [1122, 224], [1066, 211], [1019, 287], [974, 304], [919, 370], [1062, 480], [1280, 550]], '#24212b');
  polygon(ctx, [[1280, 177], [1219, 239], [1174, 207], [1125, 310], [1068, 285], [1023, 350], [1102, 410], [1280, 446]], '#48333d');
  for (let i = 0; i < 18; i++) {
    const side = i < 9 ? 1 : -1;
    const x = i < 9 ? i * 35 : 1280 - (i - 9) * 34;
    const y = 310 + rng() * 110;
    polygon(ctx, [[x, y], [x + side * 14, y - 55], [x + side * 28, y - 49], [x + side * 29, y + 35], [x + side * 11, y + 43]], '#25212b', '#69504c');
  }
  // Rim shelf, runway 08 and a clearly marked threshold.
  polygon(ctx, [[892, 328], [1015, 314], [1260, 487], [1148, 531], [1008, 426]], '#6c5654', '#af8870');
  polygon(ctx, [[949, 333], [978, 330], [1210, 484], [1159, 499]], '#242631', '#c6a98b', 2);
  for (let i = 0; i < 8; i++) {
    const t = i / 8;
    line(ctx, 967 + t * 212, 338 + t * 145, 971 + t * 215, 342 + t * 145, P.bone, 2 + t * 2);
  }
  text(ctx, '08', 1149, 471, 18, P.bone, 800);
  // Vent cones and a thick violet ash plume.
  polygon(ctx, [[293, 408], [367, 322], [414, 410]], '#332830', '#a54b35', 2);
  circle(ctx, 367, 328, 19, '#ffcb57');
  for (let i = 0; i < 10; i++) {
    const drift = Math.sin(time * 0.5 + i) * 5;
    circle(ctx, 367 + i * 14 + drift, 306 - i * 20, 20 + i * 5, `rgba(63,48,62,${0.65 - i * 0.035})`);
  }
  drawThermalSpiral(ctx, 470 + clamp((state.thermal.x - state.x) * 0.08, -60, 60), 440, time, state.inThermal);
  if (state.screen === 'flight' || state.screen === 'title') drawTargetRing(ctx, state, horizon, time);
  for (let i = 0; i < 45; i++) {
    const x = (rng() * 1280 + time * (4 + i % 5)) % 1280;
    const y = (rng() * 680 - time * (6 + i % 7) + 10000) % 680;
    ctx.fillStyle = i % 3 === 0 ? '#ffe09a' : '#ff7e3e';
    ctx.fillRect(x, y, i % 4 === 0 ? 3 : 1, i % 4 === 0 ? 7 : 3);
  }
}
export function drawThermalSpiral(ctx, x, y, time, active = false) {
  const glow = ctx.createLinearGradient(x - 80, y, x + 80, y);
  glow.addColorStop(0, '#ffc35a00');
  glow.addColorStop(0.5, active ? '#ffcd6350' : '#ffcd6324');
  glow.addColorStop(1, '#ffc35a00');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 85, y - 290, 170, 310);
  for (let strand = 0; strand < 3; strand++) {
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const h = i * 3;
      const px = x + Math.sin(i * 0.15 + time * 1.2 + strand * 2.1) * (55 - i * 0.2);
      if (i === 0) ctx.moveTo(px, y - h); else ctx.lineTo(px, y - h);
    }
    ctx.strokeStyle = strand === 1 ? '#ffdd8777' : '#ffa54888';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  text(ctx, '↑ THERMAL', x, y - 305, 12, P.gold, 700, 'center');
}
export function targetProjection(state, horizon = 258) {
  const range = state.target.z - state.z;
  const perspective = 760 / Math.max(400, Math.abs(range) + 350);
  return {
    x: 770 + clamp((state.target.x - state.x) * perspective, -550, 450),
    y: horizon + 100 - clamp((state.target.altitude - state.altitude) * 0.09, -100, 130),
    radius: clamp(150000 / (Math.abs(range) + 1000), 48, 155), range
  };
}
function drawTargetRing(ctx, state, horizon, time) {
  const { x, y, radius, range } = targetProjection(state, horizon);
  const landing = ['landing', 'crosswind'].includes(currentStage(state)?.kind);
  ctx.save();
  ctx.shadowColor = '#ffc959';
  ctx.shadowBlur = 27;
  circle(ctx, x, y, radius, null, '#ffc95e', 8);
  ctx.shadowBlur = 0;
  circle(ctx, x, y, radius + 12, null, '#ffe3a2aa', 1);
  circle(ctx, x, y, radius - 13, null, '#ffae4477', 1);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(ctx, x + Math.cos(a) * (radius - 7), y + Math.sin(a) * (radius - 7), x + Math.cos(a) * (radius - 20), y + Math.sin(a) * (radius - 20), '#fff3be', 3);
  }
  line(ctx, x - 10, y, x + 10, y, P.bone);
  line(ctx, x, y - 10, x, y + 10, P.bone);
  text(ctx, landing ? 'RUNWAY 08' : 'SEAL / TARGET', x, y - radius - 24, 17, P.bone, 800, 'center');
  text(ctx, `${Math.max(0, Math.round(range))} M`, x, y + radius + 32, 16, P.gold, 700, 'center');
  ctx.restore();
}
