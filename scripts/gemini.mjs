// Thai voices from Gemini 3.8 Flash TTS (the only Gemini TTS model that lists Thai). Key: GEMINI_API_KEY in .env (git-ignored).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const URL_ = process.env.GEMINI_URL ?? 'https://generativelanguage.googleapis.com/v1beta/interactions';
export const MODEL = 'gemini-3.8-flash-tts';
/** cast member → [Gemini voice, how they speak] */
export const CAST = {
  pim: ['Achernar', 'low, hushed and tense, telling a scary story late at night, unhurried, natural'],
  man: ['Enceladus', 'low, breathy and uneasy, telling a scary story late at night, unhurried, natural'],
  owner: ['Iapetus', 'polite but flat and cold'],
  mom: ['Sulafat', 'warm, gentle mother in her forties'],
  granny: ['Vindemiatrix', 'very old grandmother, thin dry voice, kind, slow'],
  // comedy
  host: ['Achernar', 'completely deadpan nature documentary narrator, dry and serious while saying absurd things, brisk, natural'],
  hero: ['Enceladus', 'very stoned young man, sleepy, amazed, slow and drawling, giggly breath, forgets what he was saying'],
  elder: ['Algenib', 'overexcited desert zealot shouting a prophecy in awe, fast and loud'],
  beast: ['Charon', 'huge deep lazy monster, stoned, shy and polite, asking a friend for a favour, slow'],
  // explainers
  teacher: ['Charon', 'friendly Thai science explainer for a short video, clear, confident and brisk, smiling, natural'],
  kid: ['Leda', 'little seven year old girl, small high voice, shy and scared'],
};
const key = () => {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  if (fs.existsSync('.env')) process.loadEnvFile('.env');
  if (!process.env.GEMINI_API_KEY) { console.error('GEMINI_API_KEY is missing: put it in .env'); process.exit(1); }
  return process.env.GEMINI_API_KEY;
};
const TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04';
/** Speak one line into `out` (wav, silence trimmed at both ends). */
export async function speak(text, voice, style, out) {
  const body = JSON.stringify({ model: MODEL, input: [{ type: 'user_input', content: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style }] }] }], response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice }] } });
  for (let n = 1; ; n++) {
    const r = await fetch(URL_, { method: 'POST', headers: { 'x-goog-api-key': key(), 'Content-Type': 'application/json' }, body });
    if (r.ok) {
      const c = (await r.json()).steps?.filter((s) => s.type === 'model_output').flatMap((s) => s.content ?? []).find((x) => x.type === 'audio');
      if (c?.data) { execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', 'pipe:0', '-af', `${TRIM},areverse,${TRIM},areverse`, out], { input: Buffer.from(c.data, 'base64') }); return; }
      if (n >= 3) throw new Error(`no audio for "${text}"`);
    } else {
      const why = (await r.text()).slice(0, 400);
      if (![429, 500, 503].includes(r.status) || n >= 6) throw new Error(`Gemini ${r.status}: ${why}`);
      const wait = +r.headers.get('retry-after') || 10 * n;
      // the free tier also has a daily limit (10 requests on 2026-12-24): stop instead of sleeping until tomorrow
      if (wait > 120) throw new Error(`Gemini daily limit reached, try again in ${(wait / 3600).toFixed(1)} h`);
      console.log(`${r.status}, wait ${wait}s`); await new Promise((ok) => setTimeout(ok, wait * 1000));
    }
  }
}
