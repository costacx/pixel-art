---
name: pixel-art
description: >-
  Builds pixel art animations, videos, sprites and illustrations in code on a true low-resolution grid: limited indexed
  palettes, ordered dithering, dark outlines, hand-drawn sprites, parallax and day-to-night palette changes, exported as
  MP4 (vertical 9:16 or any size). Use when something should look like pixel art, a 16-bit or retro console game, a sprite
  or 8-bit style, or when the user asks for píxel art, pixelado or videojuego retro. Not for pixelating a photo or for
  copying characters or levels from an existing game.
license: MIT
metadata:
  author: Ricardo Xalma (CostaCX)
  version: "1.0.0"
---

# Pixel Art

Pixel art is drawn **on a small grid, one square at a time**. This skill gives you a 180x320 indexed-colour screen with its tools (`assets/pixel.js`), the clock and the capture hook (`assets/stage.js`) and a finished example (`assets/scene.js`). A second one, `assets/rocket.js`, has a camera that travels: start from it for parallax, vehicles, smoke and fire.

Answer, and write the lettering, in the user's language.

## The seven rules

1. **One grid.** Every pixel on screen has the same size. Nothing is scaled, rotated or blurred after it is drawn. For a bigger character, draw it bigger.
2. **Few colours, in ramps.** Four to six steps from dark to light for each material. Move the hue as well as the brightness: shadows towards blue or purple, lights towards yellow.
3. **Dither between two steps** in big soft areas such as sky and rock. Keep it low, or off, on characters and small things.
4. **One light.** Decide where it comes from, and light every shape from there.
5. **Dark outline, not black,** around whatever has to stand out. The background goes without.
6. **Clusters, not noise.** Leaves, stones and bark are groups of pixels. A lone pixel needs a reason: a star, a glint, a flower.
7. **It moves in whole pixels** and in few poses: a walk is four pictures, a cloud slides one pixel at a time.

## Steps

1. **Plan three depths** (far, middle, near) and a path for the character with solid ground.
2. **Choose the ramps** before drawing. If there will be a night, choose its sky colours too.
3. **Copy** `assets/` to a working folder. Rewrite `scene.js` for the user's subject: it is a CostaCX example, so change the character, the words and the signature.
4. **Draw back to front.** Put whatever never moves inside `layer()` once, and `stamp()` it in every pose.
5. **Draw the characters by hand** as rows of letters, with `sprite()`. Keep the parts that move (arms, legs, eyes) apart.
6. **Contact sheet:** `python3 scripts/capture.py FOLDER sheet 1 3 5` takes seconds. Look at one frame at full size too: `sheet 3 --size 1080x1920 --stills`.
7. **Video:** `python3 scripts/capture.py FOLDER video` writes `video.mp4` with sound. Watch it before delivering it.

`MANUAL.md` has every tool, a worked example and ready-made prompts. Read `references/style.md` before choosing ramps, dithering and sprite sizes, or when a picture looks like a filtered photo.

## How it moves

- **Mosaic** in and out of a scene: blocks go from 36 pixels to 1.
- **Parallax:** far clouds slow, near clouds fast.
- **Night falls by changing the palette**, not by painting a dark layer: `palette(k, {swaps, keep, tint, warm})`, in six hard steps.
- **Jumps:** legs tucked in, an arc of 15 to 25 pixels, about 0.4 seconds.
- **Water, leaves and grass** never stop: pass `time` to them.
- Random details come from `hash()` and `noise()`, never from `Math.random()`. Otherwise they flicker.

## Before rendering

- [ ] All the pixels are the same size, letters included.
- [ ] The output is a whole multiple of the grid: 180x320 gives 540x960, 1080x1920 or 2160x3840.
- [ ] The character reads at a glance against its background.
- [ ] Feet touch the ground, and jumps land on something.
- [ ] Every colour belongs to a ramp.
- [ ] For vertical social video: nothing important against the right edge or in the bottom fifth, except the signature.

## Do not

- Shrink a photo, or a drawing made in another style, and call it pixel art.
- Mix pixel sizes, or use smooth gradients, transparency or soft shadows.
- Use characters, levels, logos or music from an existing game. Create the user's own.
- Leave "COSTACX", its robot or its website in someone else's video.

## Requirements

`pip install -r scripts/requirements.txt`, Chrome or Chromium, and ffmpeg. The pixel font is part of the code, so it works offline.
