# Style reference: pixel art

The numbers behind a picture that looks drawn pixel by pixel: how to build a palette, when to dither, and how big things are on a 180 x 320 screen. For the tools and their parameters, see [`MANUAL.md`](../MANUAL.md). All sizes are in pixels of the grid.

## 1. Palettes

**Build a ramp,** not a colour. One material, four to six steps, from dark to light.

| Step | Change from the middle colour |
|---|---|
| Darkest | much darker, 30 to 60 degrees towards blue or purple, a little less saturated |
| Shade | darker, 15 to 30 degrees towards blue or purple |
| Middle | the colour you would name: "the red one" |
| Light | lighter, 10 to 20 degrees towards yellow |
| Glint | almost white, still tinted. Under 5% of the shape |

Neighbouring steps have to be told apart when they touch. If two of them look the same at arm's length, remove one.

**How many.**

| Picture | Ramps | Colours |
|---|---|---|
| Icon or single sprite | 2 to 4 | 8 to 16 |
| Character on a simple background | 4 to 6 | 16 to 32 |
| Full landscape | 8 to 14 | 40 to 70 |

**Give each ramp one job.** The strongest colour in the scene belongs to the character, and the background stays away from it. In [`rocket.js`](../assets/rocket.js) nothing in the sky is red except things that fly.

**Depth.** Far ramps are short, light and close to the colour of the sky. Near ramps are long and reach the darkest colour. The outline, `OUTLINE`, is a dark violet: pure black looks like a hole.

**One long ramp can tell a story.** The rocket scene has a sky of ten steps, from pale yellow at the ground to near black in space. The camera climbs and the time of day seems to change, with no fade at all.

**Night.** Change the palette, not the picture. Give the sky its own night colours with `swaps`, `keep` whatever gives light, and let `tint` turn the rest blue.

## 2. Dithering

Two colours in a chequered pattern read as a third one between them. `tone()` does it with an ordered 4 x 4 pattern, and its last parameter says how wide the mixed band is.

| `dither` | Result | Use it on |
|---|---|---|
| 0 | flat bands with hard edges | letters, logos, faces, small things |
| 0.3 to 0.5 | a narrow mixed edge | characters, metal, water, leaves |
| 0.6 to 0.8 | soft but still banded | rock, earth, smoke |
| 1 | continuous mixing | skies, big spheres |

**When to leave it out.**

- On shapes under 12 pixels. The pattern is 4 pixels wide and needs room to repeat.
- Between two colours that are far apart. It turns into a net of dots: add a step to the ramp.
- On something that moves over a surface that does not. The pattern belongs to the screen, so it slides across the figure. On a moving character keep it at 0.5 or less, and pass coordinates that travel with it when it shows.
- Everywhere at once. Leave one flat area per picture, so that the eye can rest.

**Dithering as a transition.** The same 4 x 4 order can bring in a new picture: first one pixel of every sixteen, then two, and so on. Six poses are enough. It suits a calm change of place; the mosaic suits an entrance or a jump in time.

## 3. Sprites at 180 x 320

| Thing | Size | Reads as |
|---|---|---|
| Bird, flower, spark | 3 to 7 | a detail |
| Object to pick up | 8 to 12 | a gem, a key, a coin |
| Small character | 16 to 24 tall | someone in a big place |
| Main character | 32 to 48 tall | the hero of a scene |
| Machine or building | 70 to 110 tall | the subject of the scene |
| Close-up | 120 to 180 tall | a portrait, a signature |

One pixel of the grid is 6 pixels in a 1080 x 1920 video. On a phone, anything under 3 pixels of the grid is a sparkle, not a shape.

**The face.** In a character 32 pixels tall, an eye is 2 x 3 and a mouth is optional. A blink is the clearest expression you have: one pose out of twenty.

**The outline.** One pixel, on the outside. Do not draw every inner edge with it: use the dark step of the ramp between two parts of the same body.

**Curves.** The length of each step should grow or shrink in order: 1, 1, 2, 3, 5. A run such as 1, 3, 1, 2 makes a bump. Correct bumps by hand.

**Letters.** Sizes 4 and 5 for a title of up to seven letters, 2 for a line of text of up to fourteen. The width is `textWidth(words, size)`, and 166 is a good limit.

**Rows or formulas?** Write it as rows of letters if it has a face or an odd shape. Use `body()`, or a loop with `tone()`, if it is a ball, a tube or a box: the rocket is a tube whose width depends on the row.

## 4. Movement

| Move | Poses at 12 per second | Shift per pose |
|---|---|---|
| Walk | 4 in a cycle | 4 to 5 |
| Jump | 5 | an arc of 15 to 25 in all |
| Fire, sparks | a new one each time | none |
| Smoke | 8 to 20, growing and then shrinking | 1 to 3 |
| Fast camera | every pose | up to 13 |
| Shaking | 0, 1, 0, -1 | 1, never more than 2 |

**Parallax.** Multiply the camera by a number for each depth: stars 0.1 to 0.2, planets 0.4, far clouds 0.7, ground 1, clouds in front of the hero 1.35. Round the result, so that everything lands on a whole pixel.

**Nothing rotates.** A turned sprite is a new drawing. If something has to fall, let it fall straight.

## 5. Quick test

1. **Count:** can you list the ramps, and say what each one is for?
2. **Grey:** turn the picture to grey. Is the character still separate from the background?
3. **Shrink:** look at it 180 pixels wide. Does it still tell the same thing?
4. **Zoom:** at 800%, is there any pixel of another size, or any blurred edge?
5. **Lonely pixels:** does each one have a reason?
