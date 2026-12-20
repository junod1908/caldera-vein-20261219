import { polygon, line, circle, text } from './draw-primitives.js';
import { PALETTE as P } from './palette-poster.js';

/** Original CV-09 Kestrel: riveted twin-boom sealant carrier, ceramic belly and orange spars. */
export function drawHeroAircraft(ctx, state, x = 648, y = 431, scale = 1, bank = state.bank) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(bank * 0.31 - 0.09);
  ctx.scale(scale, scale);
  ctx.shadowColor = '#130f1abb';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 22;
  const wing = [[-340, 43], [-327, 11], [-132, -35], [-47, -45], [0, -70], [47, -45], [132, -35], [327, 11], [340, 43], [130, 33], [42, 54], [-42, 54], [-130, 33]];
  polygon(ctx, wing, '#171b23', '#b88b61', 2);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  polygon(ctx, [[-328, 13], [-135, -32], [-52, -41], [-57, -13], [-139, -7], [-327, 34]], '#fa7a31');
  polygon(ctx, [[328, 13], [135, -32], [52, -41], [57, -13], [139, -7], [327, 34]], '#fa7a31');
  polygon(ctx, [[-320, 38], [-160, 18], [-59, 16], [-48, 40], [-130, 28]], '#30313a');
  polygon(ctx, [[320, 38], [160, 18], [59, 16], [48, 40], [130, 28]], '#30313a');
  // Exposed spars, aerodynamic breaks and the silver fastener line.
  for (const side of [-1, 1]) {
    line(ctx, side * 155, -17, side * 160, 28, '#a59074', 2);
    line(ctx, side * 250, 1, side * 256, 36, '#a59074', 2);
    for (let i = 0; i < 18; i++) circle(ctx, side * (64 + i * 14), 1 + i * 1.5, 1.1, '#e8bc81');
    polygon(ctx, [[side * 95, -77], [side * 118, -59], [side * 132, 118], [side * 116, 154], [side * 94, 120], [side * 82, -49]], '#33313a', '#b49876', 1.5);
    polygon(ctx, [[side * 90, -46], [side * 107, -59], [side * 121, 118], [side * 107, 132]], '#de6b2c');
    polygon(ctx, [[side * 108, 106], [side * 129, 58], [side * 142, 130], [side * 124, 153]], '#171922', '#cf9c6b', 1.5);
    line(ctx, side * 116, 106, side * 130, 83, '#ff9145', 5);
    circle(ctx, side * 101, -46, 18, '#11151e', '#837362', 3);
    circle(ctx, side * 101, -46, 10, '#62564d', '#ed9c51', 2);
    // Translucent contra-rotating propeller discs.
    ctx.save();
    ctx.translate(side * 101, -56);
    ctx.scale(1, 0.32);
    circle(ctx, 0, 0, 48, '#ffe6b414', '#ffe6b442', 2);
    ctx.rotate(state.time * 45);
    line(ctx, -46, 0, 46, 0, '#ffdf9c55', 9);
    line(ctx, 0, -46, 0, 46, '#ffdf9c55', 5);
    ctx.restore();
  }
  polygon(ctx, [[-137, 125], [-126, 109], [-25, 100], [25, 100], [126, 109], [137, 125], [36, 133], [-36, 133]], '#dd6b31', '#e7b779', 2);
  polygon(ctx, [[-47, 49], [-37, -64], [-18, -116], [0, -137], [18, -116], [37, -64], [47, 49], [23, 113], [-23, 113]], '#30313a', '#d7ac7b', 2);
  polygon(ctx, [[-37, 10], [-27, -63], [0, -113], [27, -63], [37, 10], [19, 80], [-19, 80]], '#f37c35');
  polygon(ctx, [[-23, -57], [-17, -88], [0, -111], [17, -88], [23, -57], [15, -17], [-15, -17]], '#222b36', '#ffd9a0', 2);
  polygon(ctx, [[-17, -83], [-2, -100], [-2, -29], [-14, -29]], '#75818a');
  polygon(ctx, [[4, -100], [16, -83], [14, -29], [4, -29]], '#414858');
  line(ctx, -29, 20, 29, 20, '#1b212a', 5);
  polygon(ctx, [[-26, 42], [26, 42], [21, 87], [-21, 87]], '#282934', '#ae815c', 1.5);
  for (let i = 0; i < 4; i++) line(ctx, -17, 49 + i * 8, 17, 49 + i * 8, '#74695b', 2);
  text(ctx, '09', -284, 25, 24, '#22212a', 900);
  text(ctx, 'CV / 09', 203, 27, 15, '#fff0cb', 700);
  circle(ctx, -335, 30, 4, '#ff6350');
  circle(ctx, 335, 30, 4, '#d5e3aa');
  if (state.gear) {
    for (const sx of [-75, 75]) {
      line(ctx, sx, 44, sx, 91, '#cec4b0', 4);
      ctx.fillStyle = '#080b12';
      ctx.fillRect(sx - 6, 76, 12, 23);
    }
  }
  if (state.parts.engine < 55) {
    for (let i = 0; i < 7; i++) circle(ctx, 105 + Math.sin(i) * 9, 40 + i * 19, 11 + i * 2, '#28253280');
  }
  ctx.restore();
}

/** A rear three-quarter chase silhouette used by the cover shot. It keeps the wings high,
 * engines visible and the ceramic belly readable against the lava, instead of flattening the
 * aircraft into an icon. */
export function drawChaseAircraft(ctx, state, x = 640, y = 458, scale = 1, bank = -0.08) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(bank * 0.38);
  ctx.scale(scale, scale);
  ctx.shadowColor = '#090b12aa';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 34;
  polygon(ctx, [[-268, 56], [-224, 18], [-78, -8], [-36, 4], [0, -18], [36, 4], [78, -8], [224, 18], [268, 56], [112, 55], [55, 42], [-55, 42], [-112, 55]], '#111720', '#9d795d', 3);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // Dihedral wings catch the warm horizon light.
  polygon(ctx, [[-254, 49], [-210, 21], [-63, 2], [-79, 23], [-210, 66]], '#fa7a31', '#111720', 3);
  polygon(ctx, [[254, 49], [210, 21], [63, 2], [79, 23], [210, 66]], '#f27432', '#111720', 3);
  polygon(ctx, [[-210, 66], [-79, 23], [-63, 2], [-78, 29], [-204, 59]], '#252a32');
  polygon(ctx, [[210, 66], [79, 23], [63, 2], [78, 29], [204, 59]], '#252a32');
  line(ctx, -205, 39, -82, 19, '#ffd092', 3);
  line(ctx, 205, 39, 82, 19, '#ffc181', 3);
  // Twin booms and nacelles.
  for (const side of [-1, 1]) {
    polygon(ctx, [[side * 75, -12], [side * 111, -2], [side * 126, 105], [side * 102, 128], [side * 78, 99]], '#202733', '#c18a62', 2);
    polygon(ctx, [[side * 89, 26], [side * 115, 28], [side * 119, 96], [side * 98, 105]], '#525766');
    circle(ctx, side * 102, 111, 24, '#0e121a', '#e2b16e', 3);
    circle(ctx, side * 102, 111, 14, '#ff7338');
    circle(ctx, side * 102, 111, 7 + Math.sin(state.time * 12) * 2, '#ffe79c');
    ctx.globalAlpha = 0.25 + (Math.sin(state.time * 8 + side) + 1) * 0.08;
    polygon(ctx, [[side * 89, 123], [side * 115, 123], [side * 128, 215], [side * 99, 215]], '#ff6d35');
    ctx.globalAlpha = 1;
  }
  // Central rear fuselage, canopy glint and heat-shield belly.
  const fuselage = ctx.createLinearGradient(-60, -20, 66, 80);
  fuselage.addColorStop(0, '#4c535c'); fuselage.addColorStop(0.34, '#bec0b5'); fuselage.addColorStop(0.62, '#656b70'); fuselage.addColorStop(1, '#343944');
  polygon(ctx, [[-60, -24], [-39, -92], [0, -122], [39, -92], [60, -24], [44, 100], [0, 144], [-44, 100]], fuselage, '#171b23', 4);
  const canopy = ctx.createLinearGradient(-30, -105, 30, -20);
  canopy.addColorStop(0, '#8ee1e6'); canopy.addColorStop(0.22, '#315466'); canopy.addColorStop(1, '#101b29');
  polygon(ctx, [[-36, -63], [-20, -103], [0, -118], [20, -103], [36, -63], [24, -21], [-24, -21]], canopy, '#d4f6e7', 2);
  line(ctx, -15, -94, 9, -110, '#e7ffff', 4);
  polygon(ctx, [[-27, 32], [27, 32], [36, 110], [0, 146], [-36, 110]], '#e96e36', '#f4c37d', 2);
  polygon(ctx, [[-18, 78], [18, 78], [25, 119], [0, 139], [-25, 119]], '#e5c096');
  line(ctx, -25, 54, 25, 54, '#252934', 4);
  line(ctx, -19, 72, 19, 72, '#252934', 3);
  text(ctx, 'CV-09', 0, 17, 16, '#ffe0a6', 900, 'center');
  ctx.restore();
}
