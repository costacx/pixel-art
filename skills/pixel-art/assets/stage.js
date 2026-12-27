// stage.js: the small screen, the clock and the capture hook.
import { screen, show } from './pixel.js';
export const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const ramp = (t, start, dur) => Math.min(1, Math.max(0, (t - start) / dur));
/** 0 -> 1 with a small overshoot */
export const pop = (t, start, dur = 0.45) => { const k = ramp(t, start, dur), u = k - 1; return k <= 0 ? 0 : 1 + 2.4 * u * u * u + 1.4 * u * u; };

/** paint(t) redraws the whole screen for one pose. grid: size of the pixel grid. poses: pictures per second.
    The output size should be a whole multiple of the grid: 180x320 -> 540x960, 1080x1920... */
export async function run({ paint, dur = 8, poses = 12, sounds = [], grid = [180, 320] }) {
  const Q = new URLSearchParams(location.search), [gw, gh] = grid, [w, h] = (Q.get('size') || `${gw * 6}x${gh * 6}`).split('x').map(Number);
  const make = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return c; }, small = make(gw, gh), s = small.getContext('2d'), c = make(w, h); document.body.appendChild(c); const g = c.getContext('2d');
  const image = s.createImageData(gw, gh); screen(gw, gh);
  let t = 0, pose = -1, drawn = -2; const step = () => { const n = Math.floor(t * poses + 1e-4); if (n === pose) return 0; pose = n; return 1; };
  const draw = () => { if (drawn === pose) return; drawn = pose; paint(pose / poses); show(image); s.putImageData(image, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, w, h); };
  const restart = () => { t = 0; pose = -1; drawn = -2; step(); }; restart(); draw();
  window.__stage = { dur, poses, sounds, restart, advance: (x) => { t += x; return step(); }, paint: draw }; window.__ready = 1;
  if (!Q.has('capture')) { let p = 0; const loop = (now) => { t += Math.min(0.1, (now - (p || now)) / 1000); p = now; if (t > dur) restart(); step(); draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
}
