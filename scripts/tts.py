"""VoxCPM2 Thai TTS. Each cast member gets one designed voice (from a description, no real person is cloned),
saved in scripts/cast/<name>.wav, then every line is spoken with that voice as the reference.
stdin: JSON [{"cast","text","out","style"?,"seed"?}]   run: .tts/voxenv/bin/python -I scripts/tts.py <repo>
"""
import gc, json, os, sys, time
import numpy as np, soundfile as sf, torch
from voxcpm import VoxCPM

ROOT = sys.argv[1]
CAST = {
    'pim': ('A young Thai woman, low soft voice, tense and quiet, telling a scary story at night, slow pace',
            'คืนนั้นฉันอยู่บ้านคนเดียว แล้วก็ได้ยินเสียงบางอย่างดังมาจากชั้นบน'),
    'man': ('A Thai man in his thirties, deep calm voice, uneasy, telling a scary story at night, slow pace',
            'คืนนั้นผมอยู่บ้านคนเดียว แล้วก็ได้ยินเสียงบางอย่างดังมาจากชั้นบน'),
    'owner': ('A middle-aged Thai man, polite, flat and cold voice, talking on the phone',
              'สวัสดีครับ ผมเป็นเจ้าของบ้านนะครับ มีอะไรให้ช่วยไหมครับ'),
    'mom': ('A Thai woman in her forties, warm gentle motherly voice',
            'ลูกจ๋า กินข้าวหรือยังลูก แม่ทำกับข้าวไว้ให้แล้วนะ'),
    'granny': ('An old Thai grandmother about seventy, thin dry kind voice, slow',
               'หลานเอ๊ย ดึกแล้ว เข้านอนได้แล้วนะลูก ยายจะปิดไฟแล้ว'),
    'kid': ('A little Thai girl about seven years old, small high voice, shy and scared',
            'พี่คะ หนูอยู่คนเดียวมานานแล้ว หนูกลัวความมืดค่ะ'),
}

def trim(a, sr):
    """Drop leading/trailing silence, keep 40 ms around the speech."""
    a = np.asarray(a, dtype=np.float32).reshape(-1)
    n = sr // 100
    rms = np.array([np.sqrt(np.mean(a[i:i + n] ** 2)) for i in range(0, len(a), n)])
    on = np.flatnonzero(rms > rms.max() * 0.03)
    return a[max(0, (on[0] - 4) * n):(on[-1] + 5) * n]

jobs = json.load(sys.stdin)
t0 = time.time()
m = VoxCPM.from_pretrained(f'{ROOT}/.tts/vox', load_denoiser=False, optimize=False)
sr = m.tts_model.sample_rate
# lines are a few seconds long: a 1024 step cache instead of 8192 saves memory and time
tm = m.tts_model
for lm in (tm.base_lm, tm.residual_lm): lm.setup_cache(1, 1024, tm.device, next(lm.parameters()).dtype)
gc.collect(); torch.mps.empty_cache()
print('loaded', round(time.time() - t0), 's', sr, flush=True)

def say(text, seed, **kw):
    torch.manual_seed(seed); np.random.seed(seed)
    return trim(m.generate(text=text, cfg_value=2.0, inference_timesteps=10, max_len=400, **kw), sr)

os.makedirs(f'{ROOT}/scripts/cast', exist_ok=True)
for j in jobs:
    look, line = CAST[j['cast']]
    ref = f"{ROOT}/scripts/cast/{j['cast']}.wav"
    if not os.path.exists(ref):
        sf.write(ref, say(f'({look}){line}', 7), sr)
    t = time.time()
    style = f"({j['style']})" if j.get('style') else ''
    a = say(style + j['text'], j.get('seed', 7), reference_wav_path=ref)
    sf.write(j['out'], a, sr); torch.mps.empty_cache()
    print(os.path.basename(j['out']), f'{len(a)/sr:.2f}s', f'took {time.time()-t:.0f}s', flush=True)
