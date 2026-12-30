# cinema

Engine for vertical 3D cartoon shorts (1080×1920, 30fps). Remotion + React Three Fiber. Thai voices come from Gemini TTS (VoxCPM2 runs locally as the fallback), SFX are synthesised or CC0 recordings, everything renders locally.

```bash
npm install
npm run assets             # voices (Gemini TTS + ffmpeg, key in .env) and SFX into public/
npm run studio             # scrub in the browser
npm run sheet -- MyEp      # contact sheet: out/stills/MyEp.jpg (MyEp:10,50 picks frames)
npm run render -- MyEp     # out/myep.mp4
npm test && npm run typecheck
```

## วิธีทำคลิป

ภาพ 3D ทั้งหมดเขียนเป็นโค้ดแล้ว render ในเครื่อง ไม่ได้ใช้ AI สร้างวิดีโอ ส่วนที่ใช้ API มีแค่เสียงพากย์

| งาน | ใช้อะไร |
|---|---|
| ภาพ 3D และการเคลื่อนไหว | Remotion + React Three Fiber (Three.js) |
| เสียงพากย์ไทย | Gemini 3.8 Flash TTS เลือกเสียงใน `scripts/gemini.mjs` |
| เสียงประกอบ | สร้างจากโค้ด (`scripts/sfx.mjs`) + เสียงอัดจริง CC0 (`scripts/foley.mjs`) |
| ตัดต่อเสียง | ffmpeg |
| เขียนโค้ดและปั้นโมเดล | Claude Code |

### Setup ครั้งแรก

ต้องมี Node และ ffmpeg

```bash
git clone https://github.com/deploykat/cinema.git && cd cinema
npm install
echo 'GEMINI_API_KEY=ใส่ key ตรงนี้' > .env    # git ไม่เก็บไฟล์นี้
```

### ทำทีละขั้น

ตัวอย่างใช้ชื่อ `clutch` และ id `Clutch` (repo นี้มีแค่ engine ไม่มีตัวคลิป)

1. **เขียนบท** ใน `src/episodes/clutch/lines.json` ทีละประโยค: `text` = ที่พูด, `cap` = ซับ, `voice` = ใครพูด (คลิปความรู้ใช้ `teacher`)
   ```json
   [{ "id": "l1", "voice": "teacher", "text": "ทำไมต้องกำคลัตช์ ก่อนเปลี่ยนเกียร์", "cap": "ทำไมต้องกำคลัตช์\nก่อนเปลี่ยนเกียร์" }]
   ```
2. **ทำเสียง:** `npm run assets` · ประโยคที่เสียงไม่ดี ใส่ `"seed": 8` แล้วรันใหม่
3. **ทำฉาก** ใน `src/episodes/clutch/index.tsx`: โมเดล กล้อง และการเคลื่อนไหว คิดจังหวะจาก `lineTimes()` ให้ภาพกับซับตรงกับเสียง คลิปความรู้ใช้ `Explainer` ใน `src/explainer`
4. **ดูตัวอย่าง:** `npm run studio` หรือภาพนิ่งรวม `npm run sheet -- Clutch:x12`
5. **ตรวจ:** `npm test && npm run typecheck`
6. **Render:** `npm run render -- Clutch` ได้ `out/clutch.mp4` ขนาด 1080×1920 30fps

### สั่ง Claude Code ให้ทำ

เปิดใน folder นี้แล้วแก้ [หัวข้อ]

> ทำคลิป explainer แนวตั้ง 30-40 วินาที เรื่อง [หัวข้อ] ด้วย `src/explainer` เปิดด้วยมุมมองบุคคลที่หนึ่งในสถานการณ์ลุ้นๆ หยุดเวลา แล้วพุ่งกล้องทะลุเข้าไปที่กลไก กลไกต้องถูกต้องตามจริง ดูภาพนิ่งทุกช่วงแล้วแก้จนสวยก่อน render

### ให้คลิปดูดี

- เปิดด้วยเหตุการณ์ลุ้นใน 2-3 วินาทีแรก แล้วค่อยอธิบาย
- เขียนแผนภาพเป็นวินาทีก่อนทำฉาก
- โมเดลที่อยู่ใกล้กล้องต้องมีรายละเอียด ต่อจากทรงง่ายๆ แล้วดูเหมือนของเล่น
- ดูภาพนิ่งจริงแล้วแก้ซ้ำก่อน render ทุกครั้ง

## Layout

- `src/engine` — timeline, voice timing + captions, lip sync, seeded noise, cel shading, episode shell
- `src/characters` — Kid (sit / stand / lie), Adult (Mom, Dad), Face (5 expressions)
- `src/sets` — LivingRoom, Stairwell, Bedroom (night / morning), Room (generic room parts), Snow, Space, Nursery, Manor (old house)
- `src/explainer` — 3D explainers: cold open, mechanism on top, data panel and caption below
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

## Voice setup (VoxCPM2, optional)
Only for the local voices: `TTS=vox npm run assets`. Apple Silicon, ~7 GB disk, ~8 GB RAM while generating. Everything lives in `.tts/` (gitignored).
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
