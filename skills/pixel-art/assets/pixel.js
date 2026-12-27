// pixel.js: a small indexed-colour screen and the tools to draw on it. Every mark is a whole pixel; there is no blur, alpha or rotation.
const { sin, cos, PI, abs, floor, round, max, min, hypot, sqrt } = Math;
export let W = 180, H = 320;
let buf = new Uint8Array(W * H), back = buf;
export const OUTLINE = '#1b1433';

// ---- colours: each hex gets a number, so the whole picture can change palette at once ----
const table = [], number = new Map(); let shown = null;
const id = (c) => { let n = number.get(c); if (n === undefined) { n = table.length; if (n > 254) throw Error('Too many colours: keep to a few ramps'); table.push(c); number.set(c, n); } return n; };
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export function screen(w, h) { W = w; H = h; back = buf = new Uint8Array(w * h); }
/** Copies the screen to an ImageData through the current palette */
export function show(image) {
  const P = table.map((c) => shown ? shown(c) : rgb(c)), d = image.data;
  for (let i = 0; i < back.length; i++) { const q = P[back[i]] || [0, 0, 0]; d[i * 4] = q[0]; d[i * 4 + 1] = q[1]; d[i * 4 + 2] = q[2]; d[i * 4 + 3] = 255; }
}
/** Changes the palette of the whole picture in a few hard steps. swaps: {day: night}. keep: colours that do not change. tint: for the rest. warm: colour added halfway, for a sunset */
export function palette(k = 0, { swaps = {}, keep = [], tint = [0.34, 0.42, 0.78], warm = [0, 0, 0], steps = 6 } = {}) {
  k = floor(k * steps + 1e-6) / steps; const safe = new Set(keep);
  shown = !k ? null : (c) => { const a = rgb(c); if (safe.has(c)) return a; const b = swaps[c] ? rgb(swaps[c]) : a.map((v, i) => v * tint[i] + (i === 2 ? 14 : 4)); return a.map((v, i) => min(255, round(v + (b[i] - v) * k + warm[i] * 4 * k * (1 - k)))); };
}

// ---- numbers that look random but never change ----
export const hash = (x, y = 0) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const soft = (x, s) => { const i = floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i, s) * (1 - u) + hash(i + 1, s) * u; };
export const noise = (x, s = 0) => soft(x, s) * 0.55 + soft(x * 2.1, s + 9) * 0.28 + soft(x * 4.6, s + 5) * 0.17;

// ---- the pixel, and the tone made of two colours ----
export const px = (x, y, c) => { x = floor(x); y = floor(y); if (x >= 0 && y >= 0 && x < W && y < H) buf[x + y * W] = id(c); };
export const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bayer = (x, y) => (BAYER[(floor(x) & 3) + (floor(y) & 3) * 4] + 0.5) / 16;
/** v 0..1 picks a colour of the ramp (dark to light). dither 1: checkered steps, 0: flat bands */
export const tone = (ramp, v, x, y, dither = 1) => ramp[max(0, min(ramp.length - 1, floor(v * (ramp.length - 1) + 0.5 + (bayer(x, y) - 0.5) * dither)))];

// ---- layers: draw once, stamp many times ----
export function layer(fn) { const old = buf, a = new Uint8Array(W * H).fill(255); buf = a; fn(); buf = old; return a; }
export function stamp(a, dx = 0, dy = 0) { dx = round(dx); dy = round(dy); for (let y = max(0, dy); y < min(H, H + dy); y++) for (let x = max(0, dx); x < min(W, W + dx); x++) { const c = a[x - dx + (y - dy) * W]; if (c !== 255) buf[x + y * W] = c; } }
/** Dark line around everything drawn in fn, then the drawing itself */
export function outlined(fn, c = OUTLINE) { const a = layer(fn), n = id(c); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a[x + y * W] === 255 && ((x && a[x - 1 + y * W] !== 255) || (x < W - 1 && a[x + 1 + y * W] !== 255) || (y && a[x + (y - 1) * W] !== 255) || (y < H - 1 && a[x + (y + 1) * W] !== 255))) buf[x + y * W] = n; stamp(a); }

// ---- landscape ----
export function gradient(ramp, y0 = 0, y1 = H, dither = 1) { for (let y = floor(y0); y < y1; y++) for (let x = 0; x < W; x++) px(x, y, tone(ramp, (y - y0) / (y1 - y0), x, y, dither)); }
/** Flat cloud made of horizontal bars. ramp: shade, middle, light */
export function cloud(cx, cy, w, h, ramp, seed = 1) { for (let j = 0; j < h; j++) { const k = j / h, half = w / 2 * (0.25 + 0.75 * k) * (0.7 + 0.55 * hash(floor(j / 2), seed)), o = (hash(floor(j / 2), seed + 40) - 0.5) * w * 0.26; for (let x = floor(cx + o - half); x < cx + o + half; x++) { const e = 1 - k + (hash(floor(x / 5), seed + 3) - 0.5) * 0.34; px(x, cy - h + j, ramp[e > 0.62 ? 2 : e > 0.3 ? 1 : 0]); } } }
/** Ridge filled with rocky veins, lit from the left. top(x) gives its height; rim is the lit edge */
export function ridge(top, ramp, { rim, bottom = H, seed = 7, veins = 1 } = {}) { for (let x = 0; x < W; x++) { const t = floor(top(x)), lit = top(x + 2) < top(x - 2) ? 0.7 : 0.3; for (let y = t; y < bottom; y++) px(x, y, rim && y === t ? rim : tone(ramp, lit + ((noise(x * 0.5 + y * 0.09, seed) - 0.5) * 0.8 + (noise(x * 0.9 - y * 0.05, seed + 3) - 0.5) * 0.4) * veins - (y - t) * 0.0035, x, y)); } }
/** Height of a pointed peak; combine several with max() */
export const peak = (x, cx, half, height, bend = 1.15) => max(0, height * (1 - Math.pow(abs(x - cx) / half, bend)));
/** Water between left(y) and right(y), with streaks that travel with time */
export function water(left, right, ramp, { y0 = 0, y1 = H, time = 0, seed = 80 } = {}) { const s = floor(time * 8); for (let y = floor(y0); y < y1; y++) { const a = floor(left(y)), b = floor(right(y)), row = floor((y - s) / 2); for (let x = a; x <= b; x++) { const d = min(x - a, b - x); px(x, y, d < 1 ? OUTLINE : tone(ramp, min(0.16 + d * 0.035, 0.56) + (noise(x * 0.07 + row * 7.3, seed) - 0.5) * 0.85, x, y, 0.5)); } } }
/** Turf along a line: light blades on top, dark fringe below */
export function turf(top, ramp, { x0 = 0, x1 = W, depth = 8, blades = 4, seed = 1, time = 0 } = {}) { for (let x = floor(x0); x < x1; x++) { const t = floor(top(x)), a = t - floor(blades * hash(x, seed)), b = t + depth * (0.5 + hash(x, seed + 1)); for (let y = a; y < b; y++) { const lean = y < t - 1 ? round(sin(time * 2.4 + x * 0.12) * 0.7) : 0; px(x + lean, y, tone(ramp, 1 - (y - t + blades) / (depth * 1.5 + blades) + (hash(x, seed + 2) - 0.5) * 0.3, x, y)); } } }
/** Puffs of leaves with a ragged fringe. puffs: [x, y, radius] from back to front */
export function foliage(puffs, ramp, { seed = 5, time = 0, sway = 1 } = {}) {
  outlined(() => puffs.forEach(([cx, cy, r], n) => { const o = round(sway * sin(time * 1.7 + n * 0.9 + cx * 0.05)); for (let x = -r; x <= r; x++) { const e = sqrt(max(0, 1 - x * x / (r * r))), X = floor(cx + x), a = -r * 0.78 * e - 2 * hash(X >> 1, seed + n), b = r * 0.42 * e + 4.5 * hash(X >> 1, seed + n + 30) * (0.3 + e); for (let y = floor(a); y <= b; y++) { const Y = floor(cy + y), k = (y - a) / (b - a + 0.01), leaf = hash((X + (Y >> 1) % 2) >> 1, (Y >> 1) + seed); px(X + o, Y, tone(ramp, 0.98 - k * 0.92 - x / r * 0.2 + (leaf - 0.5) * 0.5, X, Y, 0.6)); } } }), ramp[0]);
}
/** Trunk, branch or root through the points [x, y, half width], with bark */
export function limb(points, ramp, { seed = 3 } = {}) { for (let i = 0; i < points.length - 1; i++) { const [ax, ay, aw] = points[i], [bx, by, bw] = points[i + 1], L = hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L, s = nx + ny * 0.6 > 0 ? 1 : -1; for (let d = 0; d <= L; d += 0.45) { const k = d / L, w = aw + (bw - aw) * k, x = ax + (bx - ax) * k, y = ay + (by - ay) * k; for (let q = -w; q <= w; q += 0.45) { const u = q / max(1, w), bark = noise(q * 0.8 + 40, seed) - 0.5 + (noise(d * 0.22 + round(q) * 3.7, seed + 1) - 0.5) * 0.8; px(x + nx * q, y + ny * q, tone(ramp, 0.56 - s * u * 0.36 + bark * 0.7, x + nx * q, y + ny * q, 0.4)); } } } }
export function pine(x, y, h, ramp, trunk = '#4a2a2a') { outlined(() => { rect(x - 1, y - 3, 3, 4, trunk); for (let i = 0; i < h; i++) { const w = 1 + (i % 6) * 1.1 + i * 0.3; for (let j = -floor(w); j <= w; j++) px(x + j, y - h + i - 2 + (abs(j) > w - 2 ? 1 : 0), tone(ramp, 0.8 - j / w * 0.3 - (i % 6) * 0.1 + (hash(x + j, i) - 0.5) * 0.4, x + j, i, 0.5)); } }, ramp[0]); }

// ---- solid things ----
/** Shaded body: pow 2 is a ball, 3 to 5 a rounded box. light: extra brightness */
export function body(cx, cy, rx, ry, ramp, { pow = 2, light = 0, rough = 0, edge = OUTLINE, dither = 0.5 } = {}) { const X = floor(rx) + 1, Y = floor(ry) + 1, q = (x, y) => Math.pow(abs(x) / (rx + 0.35), pow) + Math.pow(abs(y) / (ry + 0.35), pow); cx = round(cx); cy = round(cy); for (let y = -Y; y <= Y; y++) for (let x = -X; x <= X; x++) { if (q(x, y) > 1) continue; const rim = edge && (q(x + 1, y) > 1 || q(x - 1, y) > 1 || q(x, y + 1) > 1 || q(x, y - 1) > 1); px(cx + x, cy + y, rim ? edge : tone(ramp, 0.62 + light - x / rx * 0.26 - y / ry * 0.42 + (hash((cx + x) >> 1, (cy + y) >> 1) - 0.5) * rough, cx + x, cy + y, dither)); } }
/** rows: one string per line. legend: {letter: colour}; any other letter is empty */
export function sprite(rows, x, y, legend, { flip = false } = {}) { x = round(x); y = round(y); rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = legend[r[flip ? r.length - 1 - i : i]]; if (c) px(x + i, y + j, c); } }); }

// ---- 5x7 letters: seven rows per letter, each row is a number in base 32 ----
const FONT = {}; ('Aehhvhhh Buhhuhhu Cehggghe Duhhhhhu Evgguggv Fvgguggg Gehgnhhe Hhhhvhhh Ie44444e J72222ic Khikokih Lggggggv Mhrllhhh Nhhpljhh Oehhhhhe Puhhuggg Qehhhlid Ruhhukih Sfgge11u Tv444444 Uhhhhhhe Vhhhhha4 Whhhllla Xhha4ahh Yhhha444 Zv1248gv 0ehjlphe 14c4444e 2eh1248v 3v2421he 426aiv22 5vgu11he 668guhhe 7v124888 8ehhehhe 9ehhf12c '
  + 'a00e1fhf bggmphhu c00egghe d11djhhf e00ehvge f698s888 g0fhhf1e hggmphhh i40c444e j20622ic kggikoki lc44444e m00qllhh n00mphhh o00ehhhe p00uhugg q00djf11 r00mpggg s00ege1u t88s8896 u00hhhjd v00hhha4 w00hhlla x00ha4ah y00hhf1e z00v248v .00000cc ,0000c48 !4444404 ?eh12404 -000v000 \'c480000 :0cc0cc0 +044v440 /01248g0').split(' ').forEach((s) => { FONT[s[0]] = [...s.slice(1)].map((c) => parseInt(c, 32)); });
const MARK = { '\u0301': [2, 4], '\u0300': [8, 4], '\u0303': [13, 22], '\u0308': [10, 0] };   // accents, two rows above the letter
export const textWidth = (s, size = 1) => ([...s.normalize('NFC')].length * 6 - 1) * size;
/** Centred text, always on the grid. size: whole number. ramp: colours from bottom to top. depth: solid shadow. drop(i): vertical offset of each letter, or null to hide it */
export function text(s, cx, y, size, ramp, { edge = OUTLINE, depth = 2, dither = 1, drop = () => 0 } = {}) {
  const x0 = round(cx - textWidth(s, size) / 2);
  [...s.normalize('NFC')].forEach((ch, n) => { const d = drop(n); if (d === null) return; const parts = [...ch.normalize('NFD')], rows = FONT[parts[0]] || FONT[parts[0].toUpperCase()]; if (!rows) return; const all = [...(MARK[parts[1]] || [0, 0]), ...rows], Y = round(y + d) - 2 * size, X = x0 + n * 6 * size;
    const each = (f) => all.forEach((b, j) => { for (let i = 0; i < 5; i++) if (b >> (4 - i) & 1) f(X + i * size, Y + j * size, j); });
    if (edge) each((a, b) => { rect(a - 1, b - 1, size + 2, size + 2, edge); for (let k = 1; k <= depth; k++) rect(a + (k >> 1), b + k, size + 1, size + 1, edge); });
    each((a, b, j) => { for (let v = 0; v < size; v++) for (let u = 0; u < size; u++) px(a + u, b + v, tone(ramp, 1 - ((j - 2) * size + v) / (7 * size), a + u, b + v, dither)); });
  });
}

// ---- screen effects ----
/** Big blocks: the classic way in and out of a scene. n: block size in pixels, 1 does nothing */
export function mosaic(n) { n = round(n); if (n < 2) return; const a = buf.slice(), ox = floor(W % n / 2), oy = floor(H % n / 2); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) buf[x + y * W] = a[min(W - 1, max(0, floor((x + ox) / n) * n - ox + (n >> 1))) + min(H - 1, max(0, floor((y + oy) / n) * n - oy + (n >> 1))) * W]; }
/** Four-point star. r 0 to 4 */
export function spark(x, y, r, c) { r = round(r); px(x, y, c); for (let i = 1; i <= r; i++) { px(x + i, y, c); px(x - i, y, c); px(x, y + i, c); px(x, y - i, c); } }
