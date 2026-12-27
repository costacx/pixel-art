// scene.js: the example. A valley in 180x320 pixels, a robot crosses the river by the stones, and night falls by changing the palette.
import { run, ease, ramp } from './stage.js';
import { W, H, px, rect, tone, hash, noise, palette, layer, stamp, outlined, gradient, cloud, ridge, peak, water, turf, foliage, limb, pine, body, sprite, text, mosaic, spark, OUTLINE } from './pixel.js';
const { sin, cos, PI, abs, floor, round, max, min } = Math, DUR = 10, END = 7.25;

// palettes, from dark to light
const SKY = ['#2f8f9b', '#4fb3a6', '#7cccaa', '#c9e3a8', '#fbe7a0', '#fcc49b', '#f0a3a8'], CLOUD = ['#d998b8', '#fbd0b0', '#fff3c4'], SUN = '#fff6d0';
const PEAK = ['#33307a', '#4b45a8', '#6c5fd0', '#9a83e6', '#d3a9ea', '#f4cde0'], HILL = ['#2f3f7c', '#47569f', '#6470c4', '#8a86da'], MESA = ['#4a3a6e', '#75507c', '#a8707e', '#e09a80'];
const LEAF = ['#1c1a24', '#26402a', '#46692a', '#7d962f', '#bcc545', '#f0ea7c'], TEAL = ['#142647', '#1f4a6b', '#2a7f86', '#4fbf9d', '#a8ecb0'], GRASS = ['#173a34', '#24603c', '#4a8f3c', '#8cc24a', '#d3e26a'];
const WATER = ['#123a6b', '#1767a0', '#1aa2c4', '#3fd6cf', '#a5f3d0', '#f2ffe6'], BARK = ['#24142e', '#4a2436', '#8a4a36', '#c98a4c', '#f3cf7e'], ROCK = ['#24142e', '#4f2b3a', '#8a4b3e', '#c98352', '#f6cc86'];
const GOLD = ['#d9582b', '#ff9a3c', '#ffd34e', '#fff3c5'], LILAC = ['#5a62bb', '#9a83e7', '#f0a3a9', '#fff3c5'], NIGHT = ['#0f1238', '#1b1d5a', '#33307c', '#5b3f94', '#94529c', '#d9718f'];
const CREAM = ['#8f6a78', '#b98a78', '#ecc99a', '#fff0cf'], ORANGE = ['#8c2f2a', '#d9582c', '#ff9a3d', '#ffd08a'], GLASS = ['#14163a', '#1d2048', '#2a2f63', '#46508f'], EYE = '#9ff7ea', EYE2 = '#1fa9c9', GLOW = '#fdf7a0';
const DUSK = { swaps: { ...Object.fromEntries(SKY.map((c, i) => [c, ['#0b1030', '#121846', '#1c2360', '#2d2f7c', '#473c92', '#6a4a9e', '#8f5aa4'][i]])), [SUN]: '#f4f7ff', [CLOUD[0]]: '#2a2a6c', [CLOUD[1]]: '#4a4594', [CLOUD[2]]: '#8d7cc8' }, keep: [...GOLD, ...LILAC, EYE, GLOW, ...ORANGE.slice(1)], tint: [0.42, 0.48, 0.8], warm: [70, 6, 20] };

// the robot, drawn by hand
const HEAD = [
  '..........oooooooooo..........', '........ooAAAAAAAAaaoo........', '......oooooooooooooooooo......', '....ooCCCCCCCCCCCCCCCCccoo....', '...oCCCCCCCCCCCCCCCCCCccddo...', '..oCCCooooooooooooooooccddo...',
  '..oCConnnnnnnnnnnnnnnnoccddo..', 'oooCConNNnnnnnnnnnnnnnnoccdooo', 'AAoCConNNnnnnnnnnnnnnnnoccdoaa', 'AAoCConnn11nnnnnnn11nnnoccdoaa', 'AaoCConn1221nnnnn1221nnoccdoaa', 'AaoCConn3nn3nnnnn3nn3nnoccdoaa', 'aaoCConnnnnnnnnnnnnnnnnoccdoaa', 'oooCConnnnnnnnnnnnnnnnnocddooo',
  '..oCCconnnnnnnnnnnnnnnoccddo..', '..occccoooooooooooooooccddo...', '...occccccccccccccccccdddo....', '....oodddddddddddddddddoo.....', '......ooooooooooooooooo.......'];
const TORSO = ['....ooooooooo....', '..ooCCCCCCCccoo..', '.oCCCCCCCCCcccdo.', '.oCCCooooooccddo.', '.oCCCoAAaaocdddo.', '.oCCCoAaaaocdddo.', '.occcooooooccddo.', '..occcccccccddo..', '...oodddddddoo...', '.....ooooooo.....'];
const ARM = ['.ooo.', 'oCCco', 'oCcdo', 'oCcdo', 'oCcdo', 'oCcdo', '.ooo.'], UP = ['....ooo.', '...oCCco', '...oCcdo', '..oCCdo.', '.oCCdo..', 'oCCdo...', 'occo....', '.oo.....'], LEG = ['oCcdo', 'oCcdo', 'oCcdo', 'oAAaao', 'oooooo'], EAR = 0;
const SKIN = { o: OUTLINE, A: ORANGE[2], a: ORANGE[1], C: CREAM[3], c: CREAM[2], d: CREAM[1], n: GLASS[2], N: GLASS[3], 1: EYE, 2: EYE2, 3: EYE2 };
/** x: middle, y: ground. step: walk cycle, jump: legs tucked in, wave: arm up, -1 or 1 */
function robot(x, y, { step = null, jump = 0, wave = 0, blink = 0 } = {}) {
  x = round(x); y = round(y); const s = step === null ? 0 : sin(step * PI * 2), bob = step === null ? 0 : abs(s) > 0.5 ? 1 : 0, b = y - 33 - bob;
  [[-6, s > 0.5 ? 2 : 0], [1, s < -0.5 ? 2 : 0]].forEach(([i, up]) => sprite(LEG, x + i, y - 5 - up - jump * 2, SKIN));
  sprite(ARM, x - 11 + round(-s), b + 20 - jump * 2, SKIN); if (wave) sprite(UP, x + 6 + (wave > 0 ? 1 : 0), b + 14 - (wave > 0 ? 1 : 0), SKIN); else sprite(ARM, x + 6 + round(s), b + 20 - jump * 3, SKIN);
  sprite(TORSO, x - 8, b + 18, SKIN); sprite(HEAD, x - 15, b, blink ? { ...SKIN, 1: SKIN.n, 2: SKIN.n } : SKIN);
}

// ---- the valley ----
const mid = (y) => 98 + 18 * sin((y - 214) * 0.05) - (y - 214) * 0.12, open = (y) => ease(ramp(y, 236, 30)), mix = (a, b, k) => a + (b - a) * k;
const left = (y) => mix(mid(y) - 5 - (y - 214) * 0.62 - 2 * sin(y * 0.3), 50 + 5 * noise(y * 0.13, 4), open(y)), right = (y) => mix(mid(y) + 5 + (y - 214) * 0.62 + 2 * sin(y * 0.27), 124 + 5 * noise(y * 0.15, 6), open(y));
const bankL = (x) => 266 + 2 * sin(x * 0.16), bankR = (x) => 268 + 2 * sin(x * 0.19);
let far, near;
function build() {
  far = layer(() => {
    ridge((x) => 200 - max(peak(x, 34, 46, 76), peak(x, 50, 22, 50), peak(x, 132, 56, 106), peak(x, 112, 26, 66), peak(x, 88, 40, 52), peak(x, 178, 34, 66)) - 11 * noise(x * 0.32, 4), PEAK, { rim: '#fbe3e6', bottom: 232 });
    ridge((x) => 203 - 30 * noise(x * 0.045, 21) - 3 * noise(x * 0.4, 2), HILL, { rim: '#8fc9a0', bottom: 232, seed: 11, veins: 0.6 });
    ridge((x) => 211 - 14 * noise(x * 0.07, 40) - 2 * noise(x * 0.5, 2), MESA, { rim: '#f7bd8a', bottom: 232, seed: 15 });
    for (let y = 213; y < H; y++) for (let x = 0; x < W; x++) if (y > 214 + 2 * noise(x * 0.2, 8)) px(x, y, tone(GRASS, 0.56 - (y - 214) * 0.003 + (noise(x * 0.1 + y * 0.45, 60) - 0.5) * 0.55, x, y, 0.7));
    turf((x) => 215 + 2 * noise(x * 0.2, 8), GRASS, { depth: 4, blades: 2, seed: 12 });
  });
  near = layer(() => {
    for (const [x, y, h] of [[33, 224, 21], [152, 223, 20], [172, 230, 27], [25, 231, 27]]) pine(x, y, h, LEAF);
    // bridge
    for (let x = 76; x < 124; x++) { const y = 222 - floor(4 * sin((x - 76) / 48 * PI)); for (let j = 0; j < 4; j++) px(x, y + j, j === 0 ? '#ffd98a' : j === 3 ? BARK[0] : x % 5 === 0 ? BARK[1] : BARK[3]); if (x % 8 === 3) for (let j = 1; j < 7; j++) px(x, y - j, j === 6 ? BARK[4] : BARK[2]); px(x, y - 5, x % 2 ? BARK[3] : BARK[2]); }
    // banks: boulders packed in dark earth, then turf
    const earth = (x0, x1, top, s) => { for (let x = x0; x < x1; x++) { const e = s ? x - (right(290) + 6 * noise(x, 3)) : 0; for (let y = floor(top(x)); y < H; y++) if (s ? x > right(y) : x < left(y)) px(x, y, tone(ROCK, 0.14 + (noise(x * 0.2 + y * 1.7, 9) - 0.5) * 0.3 - (y - 270) * 0.003, x, y)); } };
    earth(0, 62, bankL, 0); earth(118, W, bankR, 1);
    [[8, 281, 8, 5], [25, 279, 7, 5], [41, 280, 8, 6], [16, 292, 9, 5], [35, 293, 8, 6], [47, 292, 6, 6], [4, 303, 8, 5], [25, 305, 9, 5], [43, 306, 8, 6], [11, 316, 9, 5], [35, 318, 9, 5], [51, 317, 6, 6], [134, 282, 8, 6], [151, 281, 7, 5], [169, 283, 9, 6], [130, 294, 7, 6], [144, 294, 6, 5], [160, 295, 9, 5], [177, 296, 7, 5], [134, 307, 8, 6], [152, 306, 8, 5], [171, 308, 8, 5], [130, 318, 7, 5], [146, 318, 8, 5], [164, 319, 9, 5]].forEach(([x, y, a, b]) => body(x, y, a, b, ROCK, { pow: 3.4, rough: 0.35, light: 0.06 - (y - 280) * 0.007, edge: ROCK[0] }));
    turf(bankL, GRASS, { x0: 0, x1: 53, depth: 7, blades: 4, seed: 3 }); turf(bankR, GRASS, { x0: 123, x1: W, depth: 7, blades: 4, seed: 5 });
    // twisted trunks: branches first, then the trunk, then the roots
    const tree = (x, s, y0) => outlined(() => { const p = (dx, dy, w) => [x + dx * s, y0 + dy, w];
      limb([p(1, -52, 3.4), p(10, -64, 2.6), p(20, -76, 1.6)], BARK); limb([p(0, -58, 3.4), p(-9, -72, 2.6), p(-13, -88, 1.6)], BARK); limb([p(3, -44, 2.2), p(13, -52, 1.8), p(24, -54, 1.2)], BARK, { seed: 6 });
      limb([p(-3, -70, 3.6), p(1, -54, 4.6), p(-2, -40, 5), p(3, -26, 5.2), p(0, -12, 6), p(1, 1, 8)], BARK);
      limb([p(-3, -8, 3.4), p(-10, 1, 2.6), p(-18, 4, 1.2)], BARK, { seed: 8 }); limb([p(4, -8, 3.4), p(11, 0, 2.6), p(20, 3, 1.4)], BARK, { seed: 9 }); limb([p(0, -6, 3), p(4, 5, 2.4), p(9, 8, 1.2)], BARK, { seed: 10 }); limb([p(-2, -5, 3), p(-5, 6, 2.2), p(-11, 9, 1)], BARK, { seed: 11 });
    });
    tree(13, 1, 267); tree(165, -1, 268);
  });
}
const STONES = [[69, 274, 9, 5], [90, 279, 9, 5], [111, 275, 9, 5]];
const LEAVES_L = [[-2, 196, 15], [14, 200, 14], [34, 206, 12], [2, 180, 17], [22, 184, 16], [40, 190, 13], [-4, 166, 14], [12, 168, 15], [30, 170, 14], [18, 155, 13]], LEAVES_R = [[180, 192, 15], [162, 198, 14], [143, 202, 12], [178, 174, 16], [158, 180, 16], [138, 186, 12], [174, 156, 15], [150, 166, 14], [164, 142, 13], [182, 140, 10]];

// ---- the trip: [start, end, from x, to x, from y, to y], all hops ----
const HOPS = [[2.45, 2.85, 36, 69, 268, 271], [3.0, 3.4, 69, 90, 271, 276], [3.55, 3.95, 90, 111, 276, 272], [4.1, 4.5, 111, 139, 272, 270]];
function hero(t) {
  if (t < 1.4) return; if (t < 2.35) return robot(-18 + 54 * ramp(t, 1.4, 0.9), 268, { step: (t - 1.4) * 2.4 });
  let x = 36, y = 268, jump = 0; for (const [a, b, x0, x1, y0, y1] of HOPS) { if (t < a) break; const k = ramp(t, a, b - a); x = x0 + (x1 - x0) * k; y = y0 + (y1 - y0) * k - 20 * sin(k * PI); jump = k < 1 ? 1 : 0; }
  robot(x, y, { jump, wave: t > 4.8 ? (floor(t * 4) % 2 ? 1 : -1) : 0, blink: t % 1.7 > 1.55 });
}
const gem = (x, y, t) => { const w = [4, 3, 1, 3][floor(t * 7) % 4]; outlined(() => { for (let j = -5; j <= 5; j++) { const k = floor(w * (1 - abs(j) / 6) + 0.5); for (let i = -k; i <= k; i++) px(x + i, y + j, i < 0 ? (j < 0 ? ORANGE[3] : ORANGE[2]) : j < 0 ? ORANGE[2] : ORANGE[1]); } }); };

function valley(t) {
  gradient(SKY, 0, 188);
  if (t > 5.3) for (let i = 0; i < 70; i++) { const x = hash(i, 1) * W, y = 4 + hash(i, 2) * 118; if (!(x > 12 && x < 170 && y > 8 && y < 100) && (t * 3 + i) % 7 > 1) spark(x, y, i % 9 === 0 ? 1 : 0, GLOW); }
  for (let y = -17; y <= 17; y++) for (let x = -17; x <= 17; x++) if (x * x + y * y < 290) px(66 + x, 126 + y, SUN);
  for (const [x, y, w, h, v, s] of [[20, 98, 74, 20, 3, 1], [150, 92, 84, 24, 3, 2], [92, 134, 60, 10, 5, 3], [190, 138, 66, 12, 5, 4], [10, 146, 50, 9, 6, 5]]) cloud((x + t * v + 60) % 300 - 60, y, w, h, CLOUD, s);
  stamp(far); foliage([[70, 216, 9], [54, 217, 9], [62, 210, 9]], TEAL, { seed: 2, time: t }); foliage([[128, 215, 9], [145, 216, 9], [136, 209, 9]], TEAL, { seed: 3, time: t });
  water(left, right, WATER, { y0: 217, time: t });
  [[93, 240, 3, 2], [104, 250, 4, 2], [84, 257, 4, 2], [72, 298, 7, 4], [106, 303, 6, 4], [88, 313, 5, 3], ...STONES].forEach(([x, y, a, b], i) => { for (let k = -a - 2; k <= a + 2; k++) if (hash(k + floor(t * 5) * 3, i) > 0.3) px(x + k, y + b + 1 - (abs(k) > a ? 1 : 0), WATER[5]); body(x, y, a, b, ROCK, { pow: 3, rough: 0.25, light: 0.08 }); });
  stamp(near); foliage(LEAVES_L, LEAF, { time: t }); foliage(LEAVES_R, LEAF, { time: t + 1, seed: 90 });
  for (let i = 0; i < 26; i++) { const r = i % 2, x = r ? 128 + floor(hash(i, 5) * 50) : floor(hash(i, 5) * 48), y = floor((r ? bankR : bankL)(x)) - 1 + floor(hash(i, 6) * 4), c = ['#ff6f91', '#ffd34f', '#fff3c6', '#ff9a3e'][i % 4]; px(x, y, c); px(x - 1, y, c); px(x, y - 1, c); }
  if (t < 5.2) for (let i = 0; i < 2; i++) { const x = (150 - t * 11 + i * 13 + 200) % 200 - 10, y = 116 + i * 7 + 2 * sin(t * 2 + i), f = floor(t * 5 + i) % 2; for (const [a, b] of f ? [[-4, -2], [-3, -2], [-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1], [3, -2], [4, -2]] : [[-4, 1], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [4, 1]]) px(x + a, y + b, GLASS[1]); }
  // gems over the stones, taken on the way
  [[69, 238], [90, 243], [111, 239]].forEach(([x, y], i) => { const a = 1.6 + i * 0.12, got = HOPS[i][1] - 0.1, u = t - got; if (t > a && u < 0) gem(x, y + round(1.5 * sin(t * 4 + i)), t + i * 0.2); else if (u >= 0 && u < 0.4) for (let k = 0; k < 6; k++) spark(x + cos(k * PI / 3) * (4 + u * 34), y + sin(k * PI / 3) * (4 + u * 34), u < 0.2 ? 2 : 0, GLOW); });
  hero(t);
  if (t > 5.4) for (let i = 0; i < 22; i++) { const x = hash(i, 11) * W + 8 * sin(t * 0.9 + i), y = 216 + hash(i, 12) * 80 + 6 * cos(t * 1.3 + i * 2), on = sin(t * 3 + i * 1.7); if (on > -0.2) spark(x, y, on > 0.75 ? 1 : 0, GLOW); }
  const drop = (n) => { const u = t - 0.75 - n * 0.07; return u < 0 ? null : u < 0.25 ? -70 * (1 - u / 0.25) : u < 0.34 ? 3 : 0; }; text('PIXEL', 90, 17, 5, GOLD, { drop, depth: 3 }); text('ART', 90, 59, 5, LILAC, { drop: (n) => { const d = drop(n + 5); return d === null ? null : -d * 1.6; }, depth: 3 });
}

// ---- the signature: the same robot, bigger, on the same grid ----
function closing(t) {
  const u = t - END; gradient(NIGHT, 0, 250);
  for (let i = 0; i < 70; i++) { const x = (hash(i, 1) * W + u * (2 + 4 * hash(i, 3))) % W, y = hash(i, 2) * 200; if ((t * 3 + i) % 6 > 1) spark(x, y, i % 8 === 0 ? 1 : 0, i % 3 ? CLOUD[2] : GLOW); }
  const roll = (v) => (x) => x + u * v; ridge((x) => 236 - 62 * noise(roll(5)(x) * 0.03, 31), NIGHT.slice(1, 5), { rim: '#d9718f', seed: 4 }); ridge((x) => 250 - 34 * noise(roll(11)(x) * 0.05, 52), ['#12122e', '#1b1d5a', '#2a2a6c', '#33307c'], { rim: '#94529c', seed: 6, veins: 0.6 });
  for (let y = 256; y < H; y++) for (let x = 0; x < W; x++) px(x, y, tone(GRASS, 0.42 - (y - 256) * 0.006 + (noise(x * 0.1 + y * 0.45, 60) - 0.5) * 0.5, x, y, 0.7)); turf((x) => 257 + 2 * sin(x * 0.08), GRASS, { depth: 9, blades: 5, time: t });
  const x = 90, y = 176 + round(1.4 * sin(t * 4)), o = { pow: 3.4 }, w = sin(t * 9), arm = (pts) => outlined(() => limb(pts, CREAM.slice(1), { seed: 77 }));
  for (let k = -34; k <= 34; k++) for (let j = 0; j < 4; j++) if (abs(k) < 34 - j * 4) px(x + k, 262 + j, GRASS[0]);
  body(x - 13, 254, 9, 9, CREAM, o); body(x + 13, 254, 9, 9, CREAM, o); body(x - 14, 261, 12, 5, ORANGE, o); body(x + 14, 261, 12, 5, ORANGE, o);
  arm([[x - 22, y + 46, 5], [x - 34, y + 58, 5], [x - 36, y + 70, 5]]); body(x - 36, y + 72, 7, 7, CREAM); arm([[x + 22, y + 46, 5], [x + 40, y + 42, 5], [x + 48 + 4 * w, y + 24, 5]]); body(x + 49 + 5 * w, y + 18, 8, 8, CREAM);
  body(x, y + 55, 27, 25, CREAM, { pow: 2.8 }); body(x, y + 56, 11, 9, ORANGE, o); spark(x - 5, y + 52, 1, ORANGE[3]);
  body(x, y - 33, 21, 7, ORANGE, o); body(x - 47, y, 8, 14, ORANGE, o); body(x + 47, y, 8, 14, ORANGE, o); body(x, y, 46, 33, CREAM, o); body(x, y + 1, 36, 22, GLASS, { pow: 3.6, light: -0.1 });
  for (let k = 0; k < 9; k++) rect(x - 27 + k, y - 13 + (k > 4 ? 0 : 5 - k), 1, 2, GLASS[3]);
  if (t % 1.9 < 1.75) for (const s of [-1, 1]) for (let i = -7; i <= 7; i++) { const e = round(6 * Math.sqrt(1 - i * i / 60)); rect(x + s * 16 + i, y + 5 - e, 1, 3, EYE); px(x + s * 16 + i, y + 8 - e, EYE2); } else for (const s of [-1, 1]) rect(x + s * 16 - 7, y + 2, 15, 2, EYE);
  const drop = (n) => { const v = u - 0.55 - n * 0.06; return v < 0 ? null : v < 0.25 ? -90 * (1 - v / 0.25) : v < 0.34 ? 3 : 0; };
  if (u > 0.4) text('MADE BY', 90, 42, 2, CLOUD, { depth: 2 }); text('COSTACX', 90, 72, 4, GOLD, { drop, depth: 3 }); if (u > 1.25) text('costacx.com', 90, 284, 2, CLOUD, { depth: 2, dither: 0 });
}

const BLOCKS = [36, 30, 24, 20, 16, 12, 9, 7, 5, 4, 3, 2];
function paint(t) {
  if (!far) build();
  if (t < END) { valley(t); palette(ramp(t, 4.9, 0.9), DUSK); } else { closing(t); palette(0); }
  if (t < 1) mosaic(BLOCKS[floor(t * 12)] || 1); const m = floor((t - END) * 12 + 0.01); if (m >= -5 && m < 0) mosaic([3, 6, 12, 20, 36][m + 5]); if (m >= 0 && m < 5) mosaic([36, 20, 12, 6, 3][m]);
}
const sounds = [[0, 'whoosh', 0.6], ...Array.from({ length: 8 }, (_, i) => [1 + i * 0.07, 'pop', 0.5]), ...[1.5, 1.7, 1.9, 2.1, 2.3].map((a) => [a, 'tick', 0.5]), ...HOPS.flatMap(([a, b], i) => [[a, 'pop', 0.8], ...(i < 3 ? [[b - 0.1, 'blip', 0.9]] : [[b, 'thud', 0.7]])]), [4.9, 'wave', 0.5], [5.4, 'chime', 0.7], [END - 0.4, 'whoosh', 0.8], ...Array.from({ length: 7 }, (_, i) => [END + 0.8 + i * 0.06, 'pop', 0.5]), [END + 1.25, 'blip', 0.8], [END + 1.5, 'chime', 0.7]];   // [second, type, volume]
run({ paint, dur: DUR, sounds });
