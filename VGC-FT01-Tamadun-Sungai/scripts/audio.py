"""Soundtrack + SFX procedural (tiada sampel luar). Baca src/timeline.json supaya cue audio = cue visual.

Output: audio/music.wav, audio/sfx.wav, audio/mix_premaster.wav (48 kHz stereo, float -> 24-bit).
Master loudness (-14 LUFS, <= -1.5 dBTP) dibuat oleh scripts/finalize.sh dengan ffmpeg loudnorm 2 laluan.
"""
import json, os, subprocess, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open(os.path.join(ROOT, 'src', 'timeline.json')))
SR = 48000
FPS = T['fps']
DUR = T['total'] / FPS
N = int(DUR * SR)
BEAT = 60 / T['bpm']           # 0.5333 s = 16 frame
Q = {k: v / FPS for k, v in T['cues'].items()}
LS = {l['id']: l['start'] for l in T['lines']}
rng = np.random.default_rng(7)

def fr(f):
    return f / FPS

def t_arr(d):
    return np.arange(int(d * SR)) / SR

def env(d, a=0.003, r=0.2):
    t = t_arr(d)
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)

def lp(x, cut):  # one-pole low-pass
    a = np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y

def hp(x, cut):
    return x - lp(x, cut)

def add(buf, sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= len(buf) or i + len(sig) <= 0:
        return
    s = sig[: len(buf) - i] * gain
    buf[i:i + len(s), 0] += s * np.sqrt(0.5 * (1 - pan))
    buf[i:i + len(s), 1] += s * np.sqrt(0.5 * (1 + pan))

def midi(n):
    return 440 * 2 ** ((n - 69) / 12)

# ── instrumen ──
def marimba(n, d=0.6):
    t = t_arr(d); f = midi(n)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.28) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / 0.05)) * np.minimum(1, t / 0.002)

def bass(n, d=0.45):
    t = t_arr(d); f = midi(n)
    saw = 2 * ((f * t) % 1) - 1
    return lp(saw, 500) * env(d, 0.004, 0.22) * 1.6

def pad(ns, d):
    t = t_arr(d); s = np.zeros_like(t)
    for n in ns:
        for det in (-0.08, 0.08):
            ph = 2 * np.pi * midi(n + det) * t
            s += np.sin(ph) + 0.25 * np.sin(2 * ph)
    a = np.minimum(1, t / 0.35) * np.minimum(1, (d - t) / 0.3).clip(0)
    return s * a / (2 * len(ns))

def kick():
    t = t_arr(0.35)
    f = 45 + 80 * np.exp(-t / 0.04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)

def clap():
    t = t_arr(0.2)
    return hp(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.05) * 0.6

def hat(d=0.06):
    t = t_arr(d)
    return hp(rng.standard_normal(len(t)), 6000) * np.exp(-t / 0.018) * 0.5

def wood(f0=1200):
    t = t_arr(0.12)
    return np.sin(2 * np.pi * f0 * t) * np.exp(-t / 0.025)

# ── SFX ──
def sfx_pop():
    t = t_arr(0.12); f = 380 + 900 * np.exp(-t / 0.02)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.04)

def sfx_drip():
    t = t_arr(0.16); f = 700 + 1300 * (t / 0.16) ** 0.5
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.045)

def sfx_tick():
    return wood(1800) * 0.7

def sfx_whoosh(d=0.35, up=True):
    t = t_arr(d); n = rng.standard_normal(len(t))
    shape = np.sin(np.pi * t / d) ** 2
    lo = lp(n, 2500 if up else 1200)
    return hp(lo, 300) * shape * 0.9

def sfx_impact():
    t = t_arr(0.6)
    body = np.sin(2 * np.pi * np.cumsum(38 + 90 * np.exp(-t / 0.05)) / SR) * np.exp(-t / 0.22)
    crack = lp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.03) * 0.5
    return body + crack

def sfx_thud():
    t = t_arr(0.4)
    return np.sin(2 * np.pi * np.cumsum(60 + 40 * np.exp(-t / 0.05)) / SR) * np.exp(-t / 0.12) + lp(rng.standard_normal(len(t)), 400) * np.exp(-t / 0.15) * 0.6

def sfx_boing():
    t = t_arr(0.45); f = 300 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.2) - 150 * t
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(0.45, 0.005, 0.18)

def sfx_scribble(d=0.45):
    t = t_arr(d); n = rng.standard_normal(len(t))
    return hp(lp(n, 3500), 1500) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t)) * np.sin(np.pi * t / d) * 0.35

def sfx_splash():
    t = t_arr(0.4); n = rng.standard_normal(len(t))
    return hp(lp(n, 5000), 800) * np.exp(-t / 0.09) * 0.8

def sfx_riser(d=0.55):
    t = t_arr(d); n = rng.standard_normal(len(t))
    sweep = np.sin(2 * np.pi * np.cumsum(300 + 900 * (t / d) ** 2) / SR) * 0.3
    return (hp(n, 1500) * 0.4 + sweep) * (t / d) ** 2

def sfx_ding(n=86, d=1.0):
    t = t_arr(d); f = midi(n)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.15)) * np.exp(-t / 0.35) * np.minimum(1, t / 0.002)

# ── MUZIK ──
mus = np.zeros((N, 2))
drums = np.zeros((N, 2))
# progression I–vi–IV–V dalam D major, 1 bar = 4 beat
CH = [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]]
ROOT_N = [38, 35, 31, 33]
bar = 4 * BEAT
nbars = int(np.ceil(DUR / bar))

def section(t):
    f = t * FPS
    if f < LS[4]: return 'intro'
    if T['cues']['beatStop'] <= f < T['cues']['lembah']: return 'stop'
    if f < LS[13]: return 'groove'
    if f < LS[14]: return 'soft'
    if f < LS[15]: return 'groove'
    return 'quiz'

ARP = [0, 1, 2, 1, 0, 2, 1, 2]  # 8th notes
MEL = [74, 76, 78, 81, 78, 76, 74, 71]
for b in range(nbars):
    c = b % 4
    t0 = b * bar
    for s8 in range(8):
        t = t0 + s8 * BEAT / 2
        if t >= DUR: break
        sec = section(t)
        if sec == 'stop':
            continue
        note = CH[c][ARP[s8]] + 12
        if sec in ('intro', 'soft', 'quiz') or s8 % 2 == 0:
            add(mus, marimba(note), t, 0.22 if sec != 'groove' else 0.18, pan=-0.25)
        if sec == 'groove' and s8 in (3, 6):
            add(mus, marimba(MEL[(b * 2 + s8) % 8], 0.5), t, 0.14, pan=0.3)
        if sec == 'groove':
            if s8 % 4 == 0: add(drums, kick(), t, 0.9)
            if s8 in (2, 6): add(drums, clap(), t, 0.35)
            add(drums, hat(), t, 0.18 if s8 % 2 else 0.1, pan=0.35)
            if s8 % 2 == 0: add(mus, bass(ROOT_N[c] + (12 if s8 == 6 else 0)), t, 0.35)
        if sec == 'soft' and s8 % 2 == 1:
            add(drums, hat(0.04), t, 0.07, pan=0.35)
        if sec == 'intro' and t * FPS >= LS[2] and s8 % 2 == 1:
            add(drums, hat(0.04), t, 0.07, pan=0.35)
        if sec == 'quiz' and s8 % 2 == 0:
            add(drums, wood(900 if s8 % 4 == 0 else 700), t, 0.12, pan=-0.2)
    # pad sepanjang bar kecuali beat-stop
    pd = pad(CH[c], bar + 0.05)
    tt = t0 + np.arange(len(pd)) / SR
    pd = pd * np.array([0.0 if section(x) == 'stop' else 1.0 for x in tt[::480]]).repeat(480)[: len(pd)]
    add(mus, pd, t0, 0.10)

# resolve akhir pada end card
add(mus, pad([62, 66, 69, 74], 1.1), fr(T['cues']['end']) - 0.02, 0.14)
add(mus, bass(38, 0.9), fr(T['cues']['end']), 0.35)
music = mus + drums

# ── SFX ikut cue ──
sfx = np.zeros((N, 2))
S = [
    ('drip1', sfx_drip, 0, 0.5, -0.2), ('drip2', sfx_drip, 0, 0.5, -0.2), ('tapStop', sfx_thud, 0, 0.6, -0.2),
    ('chip1hari', sfx_pop, 0, 0.5, 0.3), ('pening', sfx_boing, 0, 0.45, 0.1),
    ('tileMandi', sfx_pop, 0, 0.5, -0.3), ('tileMasak', sfx_pop, 0, 0.5, 0.3), ('strike', sfx_impact, 0, 0.5, 0),
    ('zoomB', sfx_whoosh, -0.25, 0.5, 0), ('pyramid', sfx_scribble, 0, 0.6, 0), ('crumble', sfx_thud, 0, 0.7, 0),
    ('four', sfx_impact, 0, 0.75, 0),
    ('card1', sfx_pop, 0, 0.5, -0.2), ('card2', sfx_pop, 0, 0.5, -0.2), ('card3', sfx_pop, 0, 0.5, -0.2), ('card4', sfx_pop, 0, 0.5, -0.2),
    ('perasan', sfx_tick, 0, 0.5, 0), ('lembah', sfx_impact, 0, 0.8, 0),
    ('wipeF', sfx_whoosh, -0.2, 0.55, 0), ('chipAir', sfx_drip, 0, 0.55, -0.3), ('fish', sfx_splash, 0, 0.6, 0), ('boat', lambda: sfx_whoosh(0.6), 0, 0.35, 0.4),
    ('zoomG', sfx_whoosh, -0.25, 0.5, 0), ('flood', sfx_riser, 0, 0.45, 0), ('lumpur', sfx_pop, 0, 0.45, 0), ('sprout', lambda: sfx_ding(91, 0.6), 0, 0.25, 0.2),
    ('wipeH', sfx_whoosh, -0.2, 0.5, 0),
    ('row1', sfx_tick, 0, 0.45, -0.2), ('row2', sfx_tick, 0, 0.45, -0.1), ('row3', sfx_tick, 0, 0.45, 0.1), ('row4', sfx_tick, 0, 0.45, 0.2),
    ('quiz', sfx_impact, 0, 0.75, 0),
    ('opt1', sfx_pop, 0, 0.4, -0.3), ('opt2', sfx_pop, 0, 0.4, 0.3), ('opt3', sfx_pop, 0, 0.4, -0.3), ('opt4', sfx_pop, 0, 0.4, 0.3),
    ('count3', lambda: wood(1500), 0, 0.5, 0), ('count2', lambda: wood(1500), 0, 0.5, 0), ('count1', lambda: wood(1500), 0, 0.5, 0),
    ('end', lambda: sfx_ding(86, 0.9), 0, 0.45, 0),
]
for name, fn, dt, g, pan in S:
    add(sfx, fn(), Q[name] + dt, g, pan)

# ── VO: rantaian pembersihan ringan + loudness suara ~-16 LUFS (fail asal tidak diubah) ──
def read_wav(path):
    w = wave.open(path); n = w.getnframes(); ch = w.getnchannels()
    b = np.frombuffer(w.readframes(n), np.uint8).reshape(-1, ch, 3)
    x = (b[..., 0].astype(np.int32) | (b[..., 1].astype(np.int32) << 8) | (b[..., 2].astype(np.int32) << 16))
    return np.where(x >= 2**23, x - 2**24, x).mean(1) / 2**23

vo_in = os.path.join(ROOT, T['vo']['file']); vo_out = os.path.join(ROOT, 'vo', 'vo_processed.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', vo_in, '-af',
    'highpass=f=80,equalizer=f=245:t=q:w=1.2:g=-2,equalizer=f=3300:t=q:w=1.0:g=2.5,'
    'acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,loudnorm=I=-16:TP=-3:LRA=7',
    '-ar', str(SR), '-ac', '1', '-c:a', 'pcm_s24le', vo_out], check=True)
v = read_wav(vo_out)
vo = np.zeros(N); o = int(T['vo']['offset'] * SR); v = v[: N - o]; vo[o:o + len(v)] = v

# ── Ducking ikut envelope suara: muzik -8 dB, SFX -3 dB semasa bercakap (attack 40 ms, release 300 ms) ──
hop = 480
e = np.sqrt(np.convolve(vo**2, np.ones(hop) / hop, 'same')[::hop])
act = (20 * np.log10(e + 1e-9) > -40).astype(float)
g = np.zeros_like(act); a_att, a_rel = np.exp(-1 / 4), np.exp(-1 / 30)
for i in range(len(act)):
    prev = g[i - 1] if i else 0.0
    g[i] = (a_att if act[i] > prev else a_rel) * prev + (1 - (a_att if act[i] > prev else a_rel)) * act[i]
g = np.interp(np.arange(N) / hop, np.arange(len(g)), g)
duck_m = 10 ** (-8 * g / 20); duck_s = 10 ** (-3 * g / 20)
mix = music * 0.8 * duck_m[:, None] + sfx * duck_s[:, None] + vo[:, None] * 1.0
# fade ekor 300 ms
fade = np.ones(N); fl = int(0.3 * SR); fade[-fl:] = np.linspace(1, 0, fl)
mix *= fade[:, None]

def write(path, x):
    x = np.clip(x, -1, 1)
    pcm = (x * 8388607).astype(np.int32)
    b = np.zeros((pcm.shape[0], 2, 3), dtype=np.uint8)
    for i in range(3):
        b[:, :, i] = (pcm >> (8 * i)) & 0xFF
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(3); w.setframerate(SR); w.writeframes(b.tobytes())

os.makedirs(os.path.join(ROOT, 'audio'), exist_ok=True)
pk = np.abs(mix).max()
write(os.path.join(ROOT, 'audio', 'music.wav'), music * 0.8 / max(pk, 1) * 0.5)
write(os.path.join(ROOT, 'audio', 'sfx.wav'), sfx / max(pk, 1) * 0.5)
write(os.path.join(ROOT, 'audio', 'vo_track.wav'), np.repeat(vo[:, None], 2, 1) / pk * 0.5)
write(os.path.join(ROOT, 'audio', 'music_ducked.wav'), music * 0.8 * duck_m[:, None] / pk * 0.5)
write(os.path.join(ROOT, 'audio', 'mix_premaster.wav'), mix / pk * 0.5)
print(f'durasi {DUR:.2f}s, peak sebelum normalisasi {pk:.2f}')
