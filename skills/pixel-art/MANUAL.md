# Mini manual

## 1. Make your first pixel art scene

Copy the `assets` folder, and replace `scene.js` with this:

```js
import { run, ramp } from './stage.js';
import { W, px, palette, gradient, cloud, ridge, peak, turf, body, sprite, text, mosaic } from './pixel.js';

const SKY = ['#3b5dc9', '#41a6f6', '#73eff7', '#f4f4f4'], SAND = ['#5d275d', '#b13e53', '#ef7d57', '#ffcd75', '#fff1c0'], CACTUS = ['#1a3a3a', '#257179', '#38b764', '#a7f070'];
const FOX = [                                       // one letter per pixel, dots are empty
  '.o.......o....', 'oFo.....oFo...', 'oFFoooooFFo...', 'oFFFFFFFFFo...', 'oFkFFFFFkFo.oo', 'oWWFFkFFWWooFo', '.oWWWWWWWooFFo', '..oFFFFFFFFFWo', '..oFFWWFFFFoo.', '..oFoooooFo...'];
const INK = { o: '#2a173b', F: '#f0703c', W: '#fff6e4', k: '#2a173c' };
const ground = (x) => 250 + 3 * Math.sin(x * 0.05);

function paint(t) {
  // 1. far: sky, a slow cloud, mountains
  gradient(SKY, 0, 200); cloud(60 + t * 4, 90, 60, 16, ['#94b0c2', '#d8e6ee', '#ffffff']);
  ridge((x) => 215 - Math.max(peak(x, 50, 60, 70), peak(x, 130, 70, 95)), SAND, { rim: SAND[4] });
  // 2. near: the ground runs to the left while the fox stays in the middle
  const run = t * 60;
  for (let x = 0; x < W; x++) for (let y = Math.floor(ground(x + run)); y < 320; y++) px(x, y, SAND[y % 9 === 0 ? 1 : 2]);
  turf((x) => ground(x + run), SAND, { depth: 5, blades: 2 });
  for (let i = 0; i < 4; i++) { const x = ((i * 70 - run) % 280 + 280) % 280 - 40, y = ground(x + run); body(x, y - 12, 5, 15, CACTUS, { pow: 3 }); }
  // 3. the fox jumps once a second
  const k = (t % 1) / 0.5, up = k < 1 ? 26 * Math.sin(k * Math.PI) : 0;
  sprite(FOX, 60, ground(67 + run) - 10 - up, INK, { flip: false });
  text('GO, FOX!', 90, 40, 3, SAND);
  if (t < 0.5) mosaic([30, 20, 12, 8, 5, 3][Math.floor(t * 12)]);
  palette(ramp(t, 2.5, 1), { keep: Object.values(INK), warm: [70, 6, 20] });   // sunset, then night
}
run({ paint, dur: 4, sounds: [[0, 'whoosh'], [1, 'pop'], [2, 'pop'], [3, 'pop']] });
```

Look at it: `python3 scripts/capture.py FOLDER sheet 0.2 1.2 3`. Render it: `python3 scripts/capture.py FOLDER video`.

The screen is 180 wide and 320 tall, with (0, 0) at the top left, and each of its pixels becomes a 6x6 square in a 1080x1920 video. For another shape, pass the grid and the size: `run({ grid: [320, 180], … })` with `--size 1920x1080`.

## 2. The tools

| Tool | What it does |
|---|---|
| `px(x, y, color)` · `rect(x, y, w, h, color)` | one pixel · a block of them |
| `tone(ramp, v, x, y, dither)` | the colour for brightness `v` (0 to 1), dithered |
| `gradient(ramp, y0, y1)` | sky |
| `cloud(x, y, w, h, [shade, middle, light], seed)` | flat cloud; `y` is its base |
| `ridge(top, ramp, {rim, bottom, seed, veins})` | mountains or hills; `top` is a function `(x) => height` |
| `peak(x, center, half width, height)` | a pointed peak for `ridge`; join several with `Math.max` |
| `water(left, right, ramp, {y0, y1, time})` | river or sea between two edges, `(y) => x` |
| `turf(top, ramp, {depth, blades, time, x0, x1})` | grass, snow or sand along a line |
| `foliage([[x, y, r], …], ramp, {time, seed})` | tree tops and bushes, puffs from back to front |
| `limb([[x, y, half width], …], ramp)` | trunks, branches, roots, arms |
| `pine(x, y, height, ramp)` | a fir tree |
| `body(x, y, rx, ry, ramp, {pow, rough, light})` | shaded solid: `pow` 2 is a ball, 3 to 5 a rounded box. `rough` makes it stone |
| `sprite(rows, x, y, legend, {flip})` | a character drawn with letters |
| `text(words, x, y, size, ramp, {depth, drop})` | chunky letters, accents included; `x` is the centre |
| `outlined(fn)` | dark line around everything drawn in `fn` |
| `layer(fn)` · `stamp(layer, dx, dy)` | draw once · place it in every pose |
| `mosaic(n)` · `spark(x, y, r, color)` | big blocks · star or glint |
| `palette(k, {swaps, keep, tint, warm})` | changes all the colours at once: 0 is day, 1 is night |
| `hash(x, y)` · `noise(x, seed)` | random numbers that never change |

The screen holds up to 255 colours. Aim for far fewer: the example uses about a dozen ramps.

## 3. Choose the colours

| Material | Ramp, from dark to light |
|---|---|
| Rock in the distance | navy, violet, lilac, pink |
| Leaves | near black, green, olive, yellow |
| Water | navy, blue, turquoise, mint, almost white |
| Wood and earth | dark plum, brown, orange, cream |
| Metal and plastic | dusty pink, sand, cream |

Distant things: lighter, bluer and with less contrast. Near things: dark shadows and warm lights.

To keep a colour bright at night (a window, eyes, a title), put it in `keep`. If two materials share a hex, they change together; make one of them slightly different.

## 4. Draw a character

1. Start with 16 to 32 pixels tall. The head can take half of it.
2. Draw the silhouette first, all in one colour. If you cannot tell what it is, change it now.
3. Add the outline, then light, middle and shade, then the eyes.
4. Split off what moves. A walk needs only legs that go up 2 pixels and a body that goes up 1.

## 5. Prompts to copy

**A platform game scene**
> Use the pixel-art skill. Make a vertical 10-second video like a 16-bit platform game: a small fox runs through an autumn forest, jumps over two logs and reaches a campfire. Then night falls and stars come out.

**A shop**
> Use the pixel-art skill. A cosy pixel art bakery at dawn, seen from the street: the lights turn on, smoke comes out of the chimney and the baker waves. Title "OPEN AT 7". 8 seconds.

**A logo**
> Use the pixel-art skill. Bring in my logo with a mosaic effect that goes from huge blocks to sharp pixels, on a starry sky. 4 seconds, 1920x1080, with console sounds.

**A sprite**
> Use the pixel-art skill. Draw an original wizard cat, 32 pixels tall, with four poses: standing, walking, jumping and casting a spell. One still image with the four poses in a row.

**A loop**
> Use the pixel-art skill. A lighthouse on a cliff during a storm, 6 seconds, square, loopable, with only 16 colours.

To correct a result, be specific: "fewer colours in the sky", "make the character bigger", "no dithering on the face", "light from the right".

## 6. If it does not look right

| You see | Do this |
|---|---|
| A photo with a filter | Fewer colours per material, bigger clusters, drawn outlines |
| Noise everywhere | Lower `rough` and `dither`, and rest the eye with flat areas |
| The character gets lost | Outline it, and make what is behind it lighter or darker |
| Blurry edges | The output is not a whole multiple of the grid |
| Letters with another pixel size | They were scaled. Use the `size` of `text()` |
| Things shake | Something uses `Math.random()`, or fractions of a pixel |
