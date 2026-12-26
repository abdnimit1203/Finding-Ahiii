# আহির খোঁজে (Finding Ahiii)

A small story game for phone and desktop: a tired turtle takes the towel off his head, ties it on as a cape and goes to look for Ahiii.
Continues the joke of the VectorTrim aquarium ("আমার আহিই টা কই?").

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies.

## Run
- Double-click `public/index.html`, or serve the folder (`npx serve public`).
- Online: Cloudflare is connected to this repository and publishes `public/` after every push to `main` (`wrangler.jsonc`; no build command).
- `?stage=lair` starts at one stage. Ids: `garden`, `kelp`, `chase`, `abyss`, `lair`.

## Controls
| | Swim | Throw | Dash |
| :--- | :--- | :--- | :--- |
| Phone | left thumb anywhere on the left half | pink button | blue button |
| Keyboard | arrows or WASD | Space, or the mouse (aims) | Shift |
| Gamepad | left stick | A or RT | B or RB |

## Where things are
All paths are inside `public/`.

| File | Purpose |
| :--- | :--- |
| `js/stages.js` | **All stages, their stories and Ahiii's letters.** Start here to add or change something |
| `js/villains.js` | The three villains and their attacks |
| `js/creatures.js` | Turtle, helper fish, enemies, pearls, letters, checkpoints, names and voices (`CAST`) |
| `js/world.js` | Themes (colours, hills, plants), floor, darkness |
| `js/scenes.js` | Figures of the story scenes and the beach |
| `js/main.js` | Intro, ending, saving, buttons, the loop |
| `js/engine.js` | Screen, input, camera, particles, dialogue, scene timing |
| `js/english.js` | The English version: every Bangla line and its translation. Add new lines here too |
| `js/post.js` | WebGL layer: water bend, light rays, bloom, shock waves |
| `js/audio.js` | Effects, music, arcade beeps, spoken lines |
| `voice/`, `js/voice-list.js` | Spoken lines (Bangla) and which file says which line; made by `tools/voices.py` |
| `js/art.js`, `js/aquarium-art.js` | Drawings; the second file comes from VectorTrim |
| `js/sfx-data.js` | Recorded effects as base64 (generated, do not edit) |

Files are plain scripts that share one scope, so a top-level name may be used only once.

## Add a stage
Add a block to `STAGES` in `js/stages.js`, at the place where it should come in the story:

```js
{
  id: 'ice', title: 'বরফের দেশ', sub: 'ঠান্ডা!', theme: 'garden',
  music: ['ocean'], length: 5000, start: [200, 380], seed: 9,
  build(b) {
    b.pearls(400, 300, 900, 300, 8, 60);  // from, to, how many, bow
    b.pillar(1200, 380, 210);             // rocks with an opening
    b.wall(1200, 295, 465);               // cracked stones in the opening
    b.add(jelly(1600, 300), puffer(1900, 400), shark(2400, 350), crab(2100), clam(2700));
  },
  async run(L) {
    await until(() => P.x > 4600);        // the stage is over when this function ends
    await scene(async () => { await say(['lalu', 'পৌঁছে গেছি!']); });
  },
},
```

`part: true` hides a stage from the chapter buttons. A new look goes into `THEMES` (`world.js`), a new villain into `villains.js` next to the others (use `bossBase`), a new speaker into `CAST` (`creatures.js`).

New lines get a voice with `python tools/voices.py make` (free Gemini key; see the top of that file). Tiffy's voice comes from ElevenLabs, so his new lines are not made by this command. Lines without a voice are shown with beeps.

Sources of all sounds: `CREDITS.md`.
