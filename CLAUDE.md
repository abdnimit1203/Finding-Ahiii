# Finding Ahiii (আহির খোঁজে)

A small story game. Plain HTML, CSS and JavaScript in `public/`: no build, no dependencies, no framework. Live: https://finding-ahiii.abdullah-ibneali152pro.workers.dev/

## Read this first
Open only the files in the row of your task. Never read `public/js/sfx-data.js`, `voice-list.js` (both made by tools) or all of `english.js`.

| Task | Open |
| :--- | :--- |
| Add or change a stage, its story or a letter | `public/js/stages.js` (see "Add a stage") |
| New voices after new words | nothing: run `python tools/voices.py make` |
| Another voice or acting for a character | `tools/voices.json` |
| New speaker (name, face) | `CAST` in `public/js/creatures.js`, and `tools/voices.json` |
| Enemies, turtle, pearls, checkpoints | `public/js/creatures.js` |
| Villains | `public/js/villains.js` |
| Look of a stage (colours, plants) | `THEMES` in `public/js/world.js` |
| Intro, ending, saving, buttons | `public/js/main.js` |
| Dialogue box, input, camera, picture quality | `public/js/engine.js` |
| Sound, music, how voices are played | `public/js/audio.js` |
| English words | `public/js/english.js` (find the Bangla line with grep) |
| Page, menu, styles | `public/index.html`, `public/style.css` |

## Add a stage (anywhere, also in the middle)
1. Put a block into `STAGES` in `stages.js` at its place in the story; README.md has an example. Chapter numbers count by themselves; `part: true` continues the chapter before it. Saved games keep working, because stages are remembered by `id`: never change an `id`.
2. Put the English of every new line into `english.js`.
3. `python tools/voices.py` lists lines without a voice, `make` records only those. A line without a voice still works, with beeps.
4. Try it: serve `public/` and open `?stage=<id>`.

How the lines must be written, so that the voice tool finds them: `['who', 'words', 'mood']`, `heroSays('words')` or `Lalu.tell('words')`, in single quotes. Changed words need a new voice; the tool names old files that can go.

## Rules
- A push to `main` goes live at once. Commit locally, push only when the owner says so.
- Only what the game needs goes to git. `voice-work/` (raw recordings), `.env`, videos and pictures of tests stay out.
- Files share one scope: a top-level name may be used only once.
- Story text is Bangla. English spelling of the name: Ahiii (three i's). The turtle is Tiffy (টিফ্ফি), told only at the end.
- Flashbacks (`post.sepiaTo = 1`) and letters get a dreamy echo by themselves.
- Must play on a phone held sideways, and turned by CSS when held upright.
- The film about the game and its recorder: `D:\WORK\video-production\projects\personal\finding-ahiii` (own CLAUDE.md).
