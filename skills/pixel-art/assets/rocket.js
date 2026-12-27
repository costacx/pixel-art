// rocket.js: the second example. The camera climbs with a rocket, from a desert launch pad to the moon. One long sky ramp, vertical parallax, smoke and a dither dissolve.
import { run, ease, ramp } from './stage.js';
import { W, H, px, rect, tone, hash, noise, layer, stamp, outlined, cloud, ridge, peak, turf, body, sprite, text, spark, OUTLINE } from './pixel.js';
const { sin, cos, PI, abs, floor, round, max, min, sqrt } = Math, DUR = 10, GO = 1.6, END = 7.3, GROUND = 262;

// palettes, from dark to light; the sky goes from the ground up to space
const SKY = ['#fff0b8', '#cdeebd', '#84dccb', '#46b4da', '#2c83cb', '#2a57ad', '#273a88', '#1d2462', '#131640', '#0a0b24'];
const SAND = ['#5a2440', '#94403f', '#cf6a3f', '#f2a052', '#ffd889'], FAR = ['#7a4a86', '#a8628c', '#d5848a', '#f3b08e'], CLOUD = ['#8fb6dc', '#d3ecf2', '#ffffff'];
const CREAM = ['#5c5480', '#9a8fb0', '#d6cbd8', '#fff8ea'], RED = ['#5e1636', '#a3203f', '#e2433f', '#ff8a5c'], STEEL = ['#1c1f3d', '#363c68', '#5f6a99', '#9fb0cf'], GLASS = ['#123a6b', '#1c79ad', '#4fd0dc', '#d6fff0'];
const FIRE = ['#e2433f', '#ff9a3c', '#ffd34e', '#fffbe0'], SMOKE = ['#8a6f94', '#c3a3ae', '#ead0c4', '#fff6e6'], GOLD = ['#d9582b', '#ff9a3c', '#ffd34e', '#fff3c5'], ICE = ['#3d63b8', '#5fa8e0', '#a9ecea', '#ffffff'];
const MOON = ['#1d1b45', '#3a3668', '#69628f', '#a39bb8', '#dcd5dc'], GIANT = ['#4a1f5e', '#8a3a74', '#cf6474', '#f5a36f', '#ffdc97'], SEA = ['#0d2a63', '#155a9c', '#2196c4', '#6fdcd6'], LAND = ['#17513f', '#2f8a4a', '#86c552', '#dcec8a'], STAR = '#fdf7c8', CACTUS = ['#173a34', '#24603c', '#4a8f3c', '#8cc24a'];

// ---- the climb: height of the rocket and of the camera, in pixels ----
const climb = (t) => { const u = max(0, t - GO); return u < 2.2 ? 34 * u * u : 34 * 4.84 + (u - 2.2) * 150; };
const camera = (t) => max(0, climb(t) - 62 - 14 * ease(ramp(t, 4, 2)));
const shake = (t) => t > GO - 0.35 && t < GO + 1.1 ? [0, 1, 0, -1][floor(t * 12) % 4] : 0;

// ---- the rocket: rows of a cylinder lit from the left ----
const HULL = 74, half = (j) => j < 26 ? 13 * Math.pow((j + 0.6) / 26, 0.62) : j < 62 ? 13 : 13 - (j - 62) * 0.28;
/** x: middle, y: bottom of the hull */
function rocket(x, y, { boosters = 1 } = {}) {
  x = round(x); y = round(y); const top = y - HULL;
  rect(x - 7, y, 15, 5, STEEL[0]); rect(x - 6, y, 13, 4, STEEL[1]); rect(x - 5, y, 3, 4, STEEL[3]);
  // fins behind the hull
  outlined(() => { for (const s of [-1, 1]) for (let j = 0; j < 30; j++) { const w = j < 20 ? j * 0.72 : 14.4 - (j - 20) * 0.5; for (let i = 8; i < 10 + w; i++) if (j < 20 + (i - 8) * 0.7) px(x + s * i, y - 20 + j, tone(RED, (s < 0 ? 0.72 : 0.4) - (j - i) * 0.012, i, j, 0.5)); } });
  outlined(() => { for (let j = 0; j < HULL; j++) { const w = floor(half(j)); for (let i = -w; i <= w; i++) { const red = j < 20 || (j > 50 && j < 56), k = i / (w + 1); px(x + i, top + j, tone(red ? RED : CREAM, 0.84 - (k + 0.35) ** 2 * 0.62 - (k < -0.8 ? 0.2 : 0), x + i, j, 0.45)); } } });
  for (let i = -12; i <= 12; i++) { px(x + i, top + 20, OUTLINE); if (abs(i) < 13) px(x + i, top + 62, CREAM[0]); }
  for (let j = 24; j < 48; j += 6) { px(x + 9, top + j, CREAM[0]); px(x - 10, top + j, CREAM[1]); }
  body(x, top + 35, 8, 8, STEEL); body(x, top + 35, 5, 5, GLASS, { light: -0.05 }); rect(x - 3, top + 32, 2, 2, GLASS[3]);
  rect(x, y - 22, 1, 22, RED[1]); rect(x - 1, y - 21, 1, 21, RED[3]);
  if (boosters) for (const s of [-1, 1]) booster(x + s * 19, y - 2);
}
function booster(x, y) { x = round(x); y = round(y); rect(x - 2, y, 5, 3, STEEL[1]); outlined(() => { for (let j = 0; j < 36; j++) { const w = j < 9 ? floor(4.4 * sqrt((j + 0.5) / 9)) : 4; for (let i = -w; i <= w; i++) px(x + i, y - 36 + j, tone(j < 9 || (j > 26 && j < 30) ? RED : CREAM, 0.8 - (i / 5 + 0.35) ** 2 * 0.6, x + i, j, 0.4)); } }); }
/** Hard tongues of fire: four colours, one inside another, redrawn every pose */
function flame(x, y, w, len, t) { const n = floor(t * 12); FIRE.forEach((c, k) => { const s = 1 - k * 0.22, L = len * s * (0.8 + 0.35 * hash(n, k)); for (let j = 0; j < L; j++) { const u = j / L, r = w * s * (1 - u * u) * (0.85 + 0.3 * hash(n * 7 + (j >> 2), k + 3)) + (hash(n, j >> 1) - 0.5); for (let i = -floor(r); i <= r; i++) px(x + i, y + j, c); } }); }
const puff = (x, y, r, ramp_ = SMOKE, light = 0) => { if (r >= 1) body(x, y, r, r * 0.86, ramp_, { edge: r > 4 ? ramp_[0] : null, light, rough: 0.12, dither: 0.6 }); };

// ---- the launch pad, drawn once ----
let pad, moon;
function build() {
  pad = layer(() => {
    const mesa = (x, a, b, h) => x < a || x > b ? 0 : h * min(1, (x - a) / 7, (b - x) / 7);
    ridge((x) => 232 - max(mesa(x, -10, 40, 44), mesa(x, 30, 58, 26), mesa(x, 128, 200, 36), mesa(x, 104, 134, 18)) - 3 * noise(x * 0.4, 4), FAR, { rim: '#ffe0b0', bottom: 250, veins: 0.7 });
    ridge((x) => 240 - max(mesa(x, 6, 34, 22), mesa(x, 150, 176, 28)) - 4 * noise(x * 0.12, 9), SAND, { rim: '#ffe6a8', bottom: 256, seed: 12, veins: 0.9 });
    for (let y = 246; y < H; y++) for (let x = 0; x < W; x++) if (y > 247 + 2 * noise(x * 0.1, 5)) px(x, y, tone(SAND, 0.86 - (y - 246) * 0.006 + (noise(x * 0.06 + y * 0.6, 60) - 0.5) * 0.5, x, y, 0.8));
    // service tower: a lattice of steel
    outlined(() => { for (let y = 158; y < 266; y++) { rect(130, y, 2, 1, STEEL[2]); rect(146, y, 2, 1, STEEL[1]); const k = (y - 158) % 14; px(132 + k, y, STEEL[2]); px(145 - k, y, STEEL[1]); if (k === 0) rect(130, y, 18, 2, STEEL[3]); } rect(134, 146, 2, 12, RED[2]); rect(127, 156, 24, 3, RED[2]); rect(127, 156, 24, 1, RED[3]); });
    // concrete pad with a warning stripe
    outlined(() => { for (let y = 266; y < 280; y++) for (let x = 40 - (y - 266); x < 152 + (y - 266); x++) px(x, y, y < 268 ? CREAM[2] : y < 273 ? ((x + y) >> 2) % 2 ? GOLD[2] : STEEL[0] : tone(STEEL, 0.62 - (y - 273) * 0.05 + (hash(x >> 2, y >> 1) - 0.5) * 0.3, x, y)); });
    const cactus = (x, y, h) => outlined(() => { const c = (i) => CACTUS[[3, 3, 2, 1][i]]; for (let j = 0; j < h; j++) for (let i = 0; i < 4; i++) if (j || (i && i < 3)) px(x + i, y - h + j, c(i)); for (const [s, a] of [[-1, 0.45], [1, 0.3]]) { const Y = round(y - h * a), X = s < 0 ? x - 5 : x + 6; rect(s < 0 ? x - 4 : x + 4, Y, 5, 2, CACTUS[2]); rect(X, Y - 7, 3, 9, CACTUS[2]); rect(X, Y - 7, 1, 8, CACTUS[3]); } });
    cactus(14, 268, 26); cactus(166, 290, 34); cactus(30, 304, 18);
    [[52, 296, 8, 5], [62, 300, 6, 4], [140, 306, 9, 5], [8, 288, 6, 4], [108, 312, 6, 3]].forEach(([x, y, a, b]) => body(x, y, a, b, SAND, { pow: 3, rough: 0.3, edge: SAND[0] }));
  });
  moon = layer(() => {
    ridge((x) => 236 - max(peak(x, 160, 40, 26), peak(x, 128, 26, 14), peak(x, 4, 34, 20)) - 6 * noise(x * 0.12, 3), MOON.slice(0, 4), { rim: MOON[3], bottom: 256, seed: 5 });
    for (let y = 244; y < H; y++) for (let x = 0; x < W; x++) if (y > 246 + 4 * noise(x * 0.05, 8)) px(x, y, tone(MOON, 0.9 - (y - 244) * 0.0065 + (noise(x * 0.07 + y * 0.5, 44) - 0.5) * 0.35, x, y, 0.8));
    // craters: dark inside, lit on the far rim
    [[136, 306, 22, 5], [92, 268, 13, 3], [20, 284, 15, 4], [166, 270, 10, 3], [70, 313, 10, 3]].forEach(([cx, cy, a, b]) => { for (let y = -b - 1; y <= b + 1; y++) for (let x = -a - 1; x <= a + 1; x++) { const q = (x / a) ** 2 + (y / b) ** 2; if (q <= 1) px(cx + x, cy + y, tone(MOON, 0.12 + (y / b + 1) * 0.16 + x / a * 0.12, cx + x, cy + y)); else if (q < 1.35) px(cx + x, cy + y, y > 0 ? MOON[4] : MOON[1]); } });
  });
}

// ---- things found on the way: [x, height, ...]. speed: 1 travels with the ground, less is further away ----
const at = (h, cam, speed = 1) => GROUND - h + cam * speed;
function sky(t, cam) { const total = 800; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px(x, y, tone(SKY, (H - y - 40 + cam * 0.98) / total, x, y, 1)); }
function balloon(x, y, t) { x = round(x + 3 * sin(t * 1.3)); y = round(y); const BAND = [RED, GOLD, RED, GOLD, RED]; outlined(() => { for (let j = -17; j <= 17; j++) { const w = j < 5 ? 15 * sqrt(max(0, 1 - (j / 17.5) ** 2)) : 14.4 - (j - 5) * 0.95; for (let i = -floor(w); i <= w; i++) { const r = BAND[min(4, max(0, floor((i / (w + 1) + 1) * 2.5)))]; px(x + i, y + j, tone(r, 0.86 - (i / 16 + 0.4) ** 2 * 0.4 - (j + 17) * 0.008, x + i, y + j, 0.5)); } } }); for (const s of [-3, 3]) for (let j = 18; j < 24; j++) px(x + s, y + j, OUTLINE); outlined(() => rect(x - 3, y + 24, 7, 5, SAND[2])); rect(x - 3, y + 24, 7, 1, SAND[4]); }
function giant(x, y, r) {
  const ring = (front) => { for (let i = -r * 2; i <= r * 2; i++) for (let j = -14; j <= 14; j++) { const q = sqrt((i / (r * 1.95)) ** 2 + ((j - i * 0.12) / 10) ** 2); if (q < 1 && q > 0.66 && (j - i * 0.12 > 0) === front && !(q > 0.82 && q < 0.86)) px(x + i, y + j, q > 0.86 ? GIANT[3] : GIANT[4]); } };
  ring(false); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) px(x + i, y + j, tone(GIANT, 0.66 - (i + j) / r * 0.3 + (noise((j - i * 0.12) * 0.22 + 20, 3) - 0.5) * 0.7, x + i, y + j, 0.8)); ring(true);
}
function globe(x, y, r, t) { for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) {
  const q = sqrt(i * i + j * j); if (q > r + 1.6) continue; if (q > r) { if (i + j < r * 0.5) px(x + i, y + j, SEA[3]); continue; }
  const lon = i / sqrt(r * r + 40 - j * j) + t * 0.05, field = (s, a, b) => sin(lon * a + sin(j * b + s) * 1.3 + s) + 0.8 * cos(j * b * 1.6 + lon * a * 0.6 + s * 2), v = 0.78 - (i + j) / r * 0.4, white = abs(j) > r * 0.87 - 2 * hash(i >> 1, 3) || field(2, 4.2, 0.22) > 1.25;
  px(x + i, y + j, white ? ICE[v > 0.5 ? 3 : v > 0.25 ? 2 : 0] : tone(field(5, 3.1, 0.11) > 0.45 ? LAND : SEA, v, x + i, y + j)); } }
const stars = (n, cam, t, from) => { for (let i = 0; i < n; i++) { const y = floor((hash(i, 2) * 340 + cam * (0.08 + 0.1 * hash(i, 4))) % 340) - 10, need = from + hash(i, 6) * 160; if (cam + (H - y) * 0.6 > need && (t * 3 + i) % 6 > 0.8) spark(hash(i, 1) * W, y, i % 9 === 0 ? 1 : 0, i % 4 ? STAR : ICE[2]); } };

function launch(t) {
  const cam = round(camera(t)), up = climb(t), jolt = shake(t), y = round(at(up, cam)) + (t > 3 ? round(sin(t * 5)) : 0), x = 90 + (t > GO && t < GO + 0.9 ? jolt : 0);
  sky(t, cam); stars(120, cam, t, 330);
  // sun, low over the desert
  { const sy = round(150 + cam * 0.55); for (let j = -15; j <= 15; j++) for (let i = -15; i <= 15; i++) if (i * i + j * j < 226) px(40 + i, sy + j, '#ffffff'); }
  // far clouds, slow
  for (const [cx, h, w, s] of [[150, 118, 70, 1], [16, 190, 84, 2], [128, 246, 60, 3], [30, 330, 90, 4], [160, 372, 80, 5]]) cloud(cx + t * 2, at(h, cam, 0.72), w, w * 0.2, CLOUD, s);
  if (t > 6 && t < 6.6) { const u = (t - 6) / 0.6; for (let i = 0; i < 22; i++) px(170 - u * 130 + i, 40 + u * 46 - i * 0.36, i < 4 ? ICE[3] : i < 12 ? ICE[2] : ICE[1]); }
  giant(136, round(at(402, cam, 0.42)), 22);
  if (cam < 330) stamp(pad, 0, cam + max(0, jolt));
  if (t > 2.4 && cam < 460) { const by = at(330, cam, 0.85); balloon(34, by, t); for (let i = 0; i < 5; i++) { const bx = (134 + i * 8 - (t - 2.6) * 16), yy = at(300 + abs(i - 2) * 6, cam, 0.8), f = floor(t * 6 + i) % 2; for (const [a, b] of f ? [[-3, -2], [-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1], [3, -2]] : [[-3, 1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 1]]) px(bx + a, yy + b, STEEL[0]); } }
  // steam before launch, then the big cloud that stays on the pad
  if (t < GO) for (let i = 0; i < 5; i++) { const u = (t * 1.1 + i * 0.2) % 1; puff(108 + u * 20, 232 - u * 7 + i, 2 + 4 * sin(u * PI), SMOKE, 0.2); }
  if (cam < 330) for (let i = 0; i < 54; i++) { const u = t - (GO - 0.3) - floor(i / 2) * 0.045, s = i % 2 ? 1 : -1; if (u < 0) continue; const r = (6 + 9 * hash(i, 3)) * min(1, u * 3.2), spread = (1 - Math.exp(-u * 1.9)) * (24 + 78 * hash(i, 5)); puff(90 + s * spread, 272 + cam - r * 0.6 - hash(i, 7) * 20 * min(1, u) + (hash(i, 8) * 8), r, SMOKE, 0.12); }
  // trail: puffs left behind, only where there is air
  if (t > GO) for (let i = 64; i >= 0; i--) { const born = (floor(t * 12) - i / 2) / 12; if (born < GO + 0.25 || climb(born) > 470) continue; const u = t - born, k = floor(born * 24 + 0.5); puff(90 + (hash(k, 1) - 0.5) * (6 + u * 16), at(climb(born), cam) + 24 + u * 14, 5 + u * 4.5 * (0.7 + hash(k, 2)) - max(0, u - 1.4) * 9, SMOKE, 0.16); }
  // boosters fall away
  const OFF = 4.75, gone = t - OFF;
  if (gone > 0 && gone < 2) for (const s of [-1, 1]) { const by = y - 2 + 60 * gone * gone + 14 * gone, bx = 90 + s * (19 + 26 * gone); booster(bx, by); if (gone < 0.45) for (let i = 0; i < 3; i++) puff(90 + s * (15 + i * 3), y - 34 + i * 12 + gone * 40, 5 - gone * 9, SMOKE, 0.3); }
  if (t > GO) { const on = min(1, (t - GO) * 4); flame(x, y + 5, 7, (26 + 10 * ease(ramp(t, 3, 1))) * on, t); if (gone < 0) for (const s of [-1, 1]) flame(x + s * 19, y + 1, 3.4, 17 * on, t + s); }
  rocket(x, y, { boosters: gone < 0 });
  // near clouds, faster than the rocket: they cross in front
  for (const [cx, h, w, s] of [[4, 235, 80, 11], [176, 262, 90, 12], [24, 318, 120, 13], [150, 336, 120, 14], [84, 362, 130, 15]]) { const cy = at(h * 1.35, cam, 1.35); if (cy > -10 && cy < H + 40) cloud(cx, cy, w, w * 0.2, CLOUD, s); }
  // rocks in space
  for (const [cx, h, r, v] of [[22, 590, 7, 6], [160, 660, 10, -5], [30, 730, 9, 7], [150, 800, 6, -8]]) { const ry = at(h, cam, 0.95); if (ry > -20 && ry < H + 20) { const X = cx + (t - 5) * v; body(X, ry, r, r * 0.8, MOON, { pow: 2.6, rough: 0.35, edge: MOON[0] }); px(X - 2, ry + 1, MOON[1]); px(X - 1, ry + 1, MOON[1]); px(X + 2, ry - 1, MOON[1]); } }
  // countdown
  const n = floor(t / 0.5); if (t < 1.5) { const u = t - n * 0.5; text(String(3 - n), 90, 58 + (u < 0.09 ? -8 : u < 0.17 ? 2 : 0), 10, GOLD, { depth: 5 }); } else if (t < 2.75 && (t < 2.2 || floor(t * 12) % 2)) { text('LIFT', 90, 34, 5, GOLD, { depth: 3 }); text('OFF!', 90, 78, 5, ICE, { depth: 3 }); }
}

// ---- the signature: the moon ----
const MAN = ['.....ooooooo.....', '...ooCCCCCCcoo...', '..oCCCCCCCCCcco..', '..oCCooooooocco..', '.oCCognnnnngocco.', '.oCCgnWnnnnngcco.', '.oCCgWWnnnnngcco.', '.oCCgnnnnnnngcdo.', '.oCCognnnnngocdo.', '..oCCooooooocdo..', '..ooccccccccdoo..', '.oCooooooooooodo.', 'oCCoCCCCCCCccocdo', 'oCCoCCaAaCCccocdo', 'oCcoCCCCCCCccocdo', 'oCcoCCCCCCcccocdo', '.oo.occccccddo.oo', '....oCCcoCCcdo...', '....oCCcoCCcdo...', '....oCCcoCCcdo...', '...oaAAaoaAAao...', '...oooooooooooo..'];
const WAVE = ['.oo..', 'oCCo.', 'oCCo.', 'oCcoo', '.oCco', '..oo.'], SUIT = { o: OUTLINE, C: CREAM[3], c: CREAM[2], d: CREAM[1], g: STEEL[2], n: GLASS[1], W: GLASS[3], a: RED[1], A: RED[2] };
function closing(t) {
  const u = t - END; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px(x, y, tone([SKY[9], SKY[8], SKY[7], SKY[6]], (y - 60) / 260, x, y));
  stars(90, 0, t, -400); globe(138, 176, 30, t); stamp(moon);
  // landing
  const k = ease(ramp(u, 0, 0.85)), y = round(256 - 110 * (1 - k)), down = u > 0.85;
  if (!down) flame(44, y + 5, 6, min(16 + 12 * k, 264 - y), t); for (let i = 0; i < 16; i++) { const a = u - 0.45 - i * 0.03, s = i % 2 ? 1 : -1; if (a > 0 && a < 0.9) puff(44 + s * (8 + a * (30 + 34 * hash(i, 2))), 262 - a * 7 * hash(i, 4), (3 + 3 * hash(i, 3)) * (1 - a / 0.9) + 1, MOON.slice(1), 0.2); }
  rocket(44, y, { boosters: 0 });
  // the astronaut hops in low gravity
  if (u > 1.0) { const v = u - 1, h = min(1, v / 0.9), x = 62 + 50 * h, hop = v < 0.9 ? 16 * abs(sin(v / 0.45 * PI)) : 0, Y = round(262 - 22 - hop); for (let i = -7; i <= 7; i++) for (let j = 0; j < 2; j++) if (abs(i) < 8 - j * 3 - hop * 0.2) px(x + i, 262 + j, MOON[1]); sprite(MAN, x - 8, Y, SUIT); if (v > 1) sprite(WAVE, x + 7 + (floor(t * 4) % 2), Y + 7, SUIT); }
  const drop = (n) => { const v = u - 0.5 - n * 0.06; return v < 0 ? null : v < 0.25 ? -90 * (1 - v / 0.25) : v < 0.34 ? 3 : 0; };
  if (u > 1.1) text('MADE BY', 90, 40, 2, ICE, { depth: 2 }); text('COSTACX', 90, 70, 4, GOLD, { drop, depth: 3 }); if (u > 1.2) text('costacx.com', 90, 286, 2, ICE, { depth: 2, dither: 0 });
}

// ---- dither dissolve: the pixels of the new picture arrive in the order of the 4x4 pattern ----
const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function dissolve(a, k) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ORDER[(x >> 1 & 3) + (y >> 1 & 3) * 4] >= k * 16) a[x + y * W] = 255; stamp(a); }
function paint(t) {
  if (!pad) build(); const k = ramp(t, END - 0.5, 0.5);
  if (t < END) launch(t); if (k >= 1) closing(t); else if (k > 0) dissolve(layer(() => closing(END)), k);
}
const sounds = [[0, 'blip', 0.8], [0.5, 'blip', 0.8], [1, 'blip', 0.8], [GO - 0.2, 'thud', 1], [GO, 'whoosh', 1], [GO + 0.5, 'wave', 0.9], [3, 'wave', 0.6], [3.9, 'whoosh', 0.6], [4.75, 'thud', 0.8], [4.8, 'pop', 0.7], [5.6, 'chime', 0.5], [6, 'whoosh', 0.4], [END - 0.4, 'wave', 0.5], ...Array.from({ length: 7 }, (_, i) => [END + 0.75 + i * 0.06, 'pop', 0.5]), [END + 0.85, 'thud', 0.8], [END + 1.2, 'blip', 0.8], [END + 1.45, 'pop', 0.6], [END + 1.9, 'chime', 0.7]];   // [second, type, volume]
run({ paint, dur: DUR, sounds });
