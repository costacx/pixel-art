# Pixel Art

**A pixel art animation skill for AI agents.** A true 180x320 grid, limited palettes, ordered dithering and hand-drawn sprites. All in code: no image generator, no filter, no footage.

<p align="center"><a href="https://skillshubmcp.com/en/skill/videos/"><img src="https://raw.githubusercontent.com/costacx/claymation/main/media/skillshub-videos-en.jpg" width="800" alt="SkillsHub MCP: Claude skills for making videos. Styles, skills and tools to create, animate and edit"></a></p>

<p align="center"><b>Looking for many more styles?</b> Visit <a href="https://skillshubmcp.com/en/skill/videos/">SkillsHub MCP</a>: visual styles, skills and tools to create, animate and edit videos with Claude, each one with its own page.</p>

<p align="center"><img src="media/demo.webp" width="300" alt="A mosaic sharpens into a valley with purple mountains; a robot crosses the river by the stones collecting gems, and night falls"></p>

<p align="center"><a href="media/demo.mp4">Watch the full video with sound</a></p>

<p align="center"><img src="media/storyboard.jpg" width="800" alt="Ten frames of the example video"></p>

The storyboard reads from left to right, top row first. Huge blocks shrink into a valley while the title drops in, letter by letter. The robot walks to the river, hops across on three stones and takes a gem on each jump. In the second row the palette changes in six hard steps, first to sunset and then to night, and stars and fireflies come out. A mosaic closes the scene and opens the signature, with the robot drawn again, bigger, on the same grid.

## Install

```bash
npx skills add costacx/pixel-art
```

Or copy `skills/pixel-art/` into your agent's skills folder. In the Claude app, zip that folder and upload it as a skill.

## Ask for it

> Use the pixel-art skill. Make a vertical 10-second video like a 16-bit platform game: a small fox runs through an autumn forest, jumps over two logs and reaches a campfire. Then night falls and stars come out.

> Use the pixel-art skill. Bring in my logo with a mosaic effect that goes from huge blocks to sharp pixels, on a starry sky. 4 seconds, 1920x1080, with console sounds.

More prompts, and a step-by-step guide, in the [mini manual](skills/pixel-art/MANUAL.md). Palettes, dithering and sprite sizes are in the [style reference](skills/pixel-art/references/style.md).

## How a scene is built

<p align="center"><img src="media/build-up.jpg" width="700" alt="A mushroom house in six numbered steps, from a flat silhouette on a grid to a night scene with a lit window"></p>

1. Draw the silhouette on the grid, in one colour. If it does not read now, detail will not save it.
2. Give each material its middle colour, flat.
3. Turn each colour into a ramp, and decide where the light comes from. Here, top left.
4. Dither between the steps of the ramps. Skies get a lot, small things none.
5. Add the dark outline and the clusters: planks, bricks, blades of grass, stones.
6. Change the palette for the night. The drawing is the same; only the window and the stars keep their colours.

## What it does

- **One real grid.** Everything is drawn at 180x320, letters included, and enlarged without smoothing.
- **Colour ramps with ordered dithering**, as on a 16-bit console.
- **Landscape tools:** craggy peaks, clouds, rivers, twisted trees, leaves, grass and boulders.
- **Sprites written as text**, one letter per pixel, so an agent can draw and correct them.
- **Night by palette change:** the whole picture turns to sunset and then to night in six steps.
- **Mosaic transitions**, parallax and a built-in pixel font with accents.
- **MP4 export** in any size, with simple synthesised sounds.

## Frames

| | | |
|---|---|---|
| ![The robot jumping between the stones](media/frame-1.jpg) | ![The same valley at night, with fireflies](media/frame-2.jpg) | ![The signature, with a bigger robot on the same grid](media/frame-3.jpg) |

## Second example: Lift-off

<p align="center"><img src="media/rocket.webp" width="300" alt="A pixel art rocket takes off from a desert, climbs through the clouds past a balloon and a ringed planet, and lands on the moon"></p>

<p align="center"><a href="media/rocket.mp4">Watch the full video with sound</a></p>

The same grid, with a camera that travels. In the valley the picture stays still and the robot crosses it; here the rocket stays near the middle and the world goes down. Each depth moves at its own speed, and the sky is one ramp of ten colours, from the desert to space. The boosters fall away, and a dither dissolve brings in the moon.

| | | |
|---|---|---|
| ![The rocket leaving the pad in a cloud of smoke](media/rocket-frame-1.jpg) | ![The boosters coming off among the clouds](media/rocket-frame-2.jpg) | ![The rocket and an astronaut on the moon, with the signature](media/rocket-frame-3.jpg) |

All ten moments are in its [storyboard](media/rocket-storyboard.jpg), and the code is in [`rocket.js`](skills/pixel-art/assets/rocket.js).

## Try it without an agent

You need Python, Chrome and ffmpeg.

```bash
pip install -r skills/pixel-art/scripts/requirements.txt
python3 skills/pixel-art/scripts/capture.py skills/pixel-art/assets sheet   # contact sheet
python3 skills/pixel-art/scripts/capture.py skills/pixel-art/assets video   # 1080x1920 MP4
```

For the second example, a rocket on its way to the moon, add `--page rocket.html` to either command.

To play it live, run `python3 -m http.server -d skills/pixel-art/assets` and open `http://localhost:8000`.

## More animation skills

| Skill | Look |
|---|---|
| [claymation](https://github.com/costacx/claymation) | plasticine sculpted by hand, fingerprints included |
| [cubism](https://github.com/costacx/cubism) | front and profile at once, in bold colour planes |
| [linocut](https://github.com/costacx/linocut) | white cuts carved into black ink |
| [needle-felting](https://github.com/costacx/needle-felting) | soft wool, fuzzy edges and felt leaves |

They install the same way: `npx skills add costacx/<name>`.

## Credits

Made by Ricardo Xalma, [CostaCX](https://costacx.com). Same family: [linocut](https://github.com/costacx/linocut), [cubism](https://github.com/costacx/cubism) and [claymation](https://github.com/costacx/claymation).

MIT licensed. See [NOTICE](NOTICE.md) for the CostaCX brand.

## ¿Hablas español?

<p align="center"><a href="https://skillshubmcp.com/skill/videos/"><img src="https://raw.githubusercontent.com/costacx/claymation/main/media/skillshub-videos-es.jpg" width="800" alt="SkillsHub MCP: skills de Claude para hacer vídeos. Estilos, skills y herramientas para crear, animar y editar"></a></p>

<p align="center"><b>¿Buscas muchos más estilos?</b> Entra en <a href="https://skillshubmcp.com/skill/videos/">SkillsHub MCP</a>: estilos visuales, skills y herramientas para crear, animar y editar vídeos con Claude, cada uno con su ficha.</p>
