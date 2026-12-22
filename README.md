# cinema

Engine for vertical 3D cartoon shorts (1080×1920, 30fps). Remotion + React Three Fiber. Thai voices come from macOS `say`, SFX are synthesised, everything renders locally.

```bash
npm install
npm run assets             # voices (macOS + ffmpeg) and SFX into public/
npm run studio             # scrub in the browser
npm run sheet -- MyEp      # contact sheet: out/stills/MyEp.jpg (MyEp:10,50 picks frames)
npm run render -- MyEp     # out/myep.mp4
npm test && npm run typecheck
```

## Layout

- `src/engine` — timeline, voice timing + captions, lip sync, seeded noise, cel shading, episode shell
- `src/characters` — Kid (sit / stand / lie), Adult (Mom, Dad), Face (5 expressions)
- `src/sets` — LivingRoom, Stairwell, Bedroom (night / morning), Room (generic room parts), Snow, Space, Nursery
- `src/ui` — captions, phone insert, film grain
- `scripts` — voices, SFX, contact sheet, render

## Adding an episode

Create `src/episodes/<name>/`. It is picked up automatically; episodes are not part of this repo.

- `lines.json`: `[{ "id": "n1", "voice": "narrator", "text": "..." }]`. Voices: `narrator`, `mom`, `mom_far`, `mom_muffled`, `mom_creepy`, `mom_whisper`, `kid`, `kid_whisper`, `mom_thing`, `mom_radio`, `man`, `man_polite`, `man_door`
- `index.tsx`: default-exports an `EpisodeDef` (`src/engine/Episode.tsx`) with shots, cues, captions and a `Scene`

Time shots from `lineTimes()` so cuts follow the real audio length. All motion must come from the frame number and `noise1()`, never `Math.random()` or the clock.

## Ghost look (owner's calls)

- Uncanny version of the cartoon face, never real human faces.
- Keep the pupils: blank white eyes were tried and are less scary.
