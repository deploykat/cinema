# cinema

Engine for vertical 3D cartoon shorts (1080×1920, 30fps). Remotion + React Three Fiber. Thai voices are generated locally with VoxCPM2 (Apache-2.0), SFX are synthesised, everything renders locally.

```bash
npm install
npm run assets             # voices (VoxCPM2 + ffmpeg, setup below) and SFX into public/
npm run studio             # scrub in the browser
npm run sheet -- MyEp      # contact sheet: out/stills/MyEp.jpg (MyEp:10,50 picks frames)
npm run render -- MyEp     # out/myep.mp4
npm test && npm run typecheck
```

## Layout

- `src/engine` — timeline, voice timing + captions, lip sync, seeded noise, cel shading, episode shell
- `src/characters` — Kid (sit / stand / lie), Adult (Mom, Dad), Face (5 expressions)
- `src/sets` — LivingRoom, Stairwell, Bedroom (night / morning), Room (generic room parts), Snow, Space, Nursery, Manor (old house)
- `src/ui` — captions, phone insert, film grain
- `scripts` — voices, SFX, contact sheet, render

## Adding an episode

Create `src/episodes/<name>/`. It is picked up automatically; episodes are not part of this repo.

- `lines.json`: `[{ "id": "n1", "voice": "narrator", "text": "..." }]`. Voices: `narrator`, `mom`, `mom_far`, `mom_muffled`, `mom_creepy`, `mom_whisper`, `kid`, `kid_whisper`, `mom_thing`, `mom_radio`, `man`, `man_polite`, `man_door`, `man_radio`
- `index.tsx`: default-exports an `EpisodeDef` (`src/engine/Episode.tsx`) with shots, cues, captions and a `Scene`

Time shots from `lineTimes()` so cuts follow the real audio length. All motion must come from the frame number and `noise1()`, never `Math.random()` or the clock.

## Ghost look (owner's calls)

- Uncanny version of the cartoon face, never real human faces.
- Keep the pupils: blank white eyes were tried and are less scary.

## Voice setup
Apple Silicon, ~7 GB disk, ~8 GB RAM while generating. Everything lives in `.tts/` (gitignored).
```bash
uv venv -p 3.12 .tts/voxenv && uv pip install -p .tts/voxenv/bin/python -r scripts/tts-requirements.txt
.tts/voxenv/bin/hf download openbmb/VoxCPM2 --revision 7936080b41163874f38610f46f438e2c0757f9fd --local-dir .tts/vox
```
- `scripts/tts.py` `CAST`: one designed voice per character (written description, no real person cloned). The reference takes in `scripts/cast/` define how each character sounds: keep them, deleting one gives that character a new voice.
- `scripts/voice.mjs` `VOICES`: which cast member speaks a voice name, and its effects.
- Bad take of a line: add `"seed": <n>` to it in `lines.json` and run `npm run assets` again. Check the length of very short lines (`ลูก...`).
- Never publish audio made with macOS `say` (personal, non-commercial licence). VoxCPM2's authors ask for AI audio to be labelled.
- Only the sound changed (same line lengths): `node scripts/render.mjs --audio <Id>` rebuilds the sound track and keeps the rendered picture.

## เสียง SFX อัดจริง
`scripts/foley/<n>.flac` = CC0 จาก bigsoundbank.com (เลขไฟล์ = เลขเสียงในเว็บ) ตัด/ปรับด้วย `node scripts/foley.mjs` ออกมาเป็น `public/sfx/f_*.wav`
