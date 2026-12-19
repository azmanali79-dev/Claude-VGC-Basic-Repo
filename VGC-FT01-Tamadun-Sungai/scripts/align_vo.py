"""Sync timeline dengan VO: cari segmen ucapan (jeda >= 0.18 s di bawah -35 dBFS), petakan ke 15 baris skrip,
anggar masa perkataan (ikut panjang aksara dalam segmen), dan bina semula src/timeline.json.
Tiada ASR digunakan: pemetaan segmen -> baris disemak melalui bilangan segmen dan durasi, bukan transkrip."""
import json, os, re, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
VO_OFFSET = 0.10           # VO bermula 0.1 s selepas frame 0
LEAD = 0.12                # babak/baris bermula sedikit sebelum suara
V1 = json.load(open(os.path.join(ROOT, 'archive', 'timeline_v1_textled.json')))

w = wave.open(os.path.join(ROOT, 'vo', 'vo_48k.wav')); sr = w.getframerate(); n = w.getnframes()
b = np.frombuffer(w.readframes(n), np.uint8).reshape(-1, 3)
x = (b[:, 0].astype(np.int32) | (b[:, 1].astype(np.int32) << 8) | (b[:, 2].astype(np.int32) << 16))
x = np.where(x >= 2**23, x - 2**24, x) / 2**23
hop = int(0.01 * sr)
rms = np.sqrt(np.convolve(x**2, np.ones(hop) / hop, 'same')[::hop])
db = 20 * np.log10(rms + 1e-9)
active = db > -35
# segmen = kawasan aktif dipisah oleh senyap >= 0.18 s
segs, start, quiet = [], None, 0
for i, a in enumerate(active):
    if a:
        if start is None: start = i
        quiet = 0; last = i
    elif start is not None:
        quiet += 1
        if quiet >= 18:
            segs.append((start * 0.01, (last + 1) * 0.01)); start = None
if start is not None: segs.append((start * 0.01, (last + 1) * 0.01))
segs = [(a, b) for a, b in segs if b - a > 0.15]
print(len(segs), 'segmen:', ' '.join(f'{a:.2f}-{b:.2f}' for a, b in segs))
assert len(segs) == 20, 'bilangan segmen berubah — semak pemetaan'

# baris -> segmen, dan pecahan teks setiap segmen
MAP = [[0], [1], [2, 3], [4], [5], [6], [7], [8], [9, 10], [11], [12], [13], [14, 15], [16, 17], [18, 19]]
SPLIT = {3: ['Sekarang bayangkan,'], 9: ['Perasan tak?'], 13: ['Di Mesir pula,'], 14: ['Jadi, bila nampak nama tamadun,'], 15: ['Sekarang cuba jawab:']}

lines = []
for ln, seglist in zip(V1['lines'], MAP):
    plain = re.sub(r'[{}\[\]]', '', ln['text'])
    words = plain.split()
    parts = [words] if len(seglist) == 1 else [SPLIT[ln['id']][0].split(), words[len(SPLIT[ln['id']][0].split()):]]
    wt = []
    for ws, si in zip(parts, seglist):
        a, bb = segs[si]
        L = np.array([len(re.sub(r'\W', '', q)) + 1.5 for q in ws]); c = np.concatenate([[0], np.cumsum(L)])[:-1] / L.sum()
        wt += [a + VO_OFFSET + f * (bb - a) for f in c]
    s0 = segs[seglist[0]][0] + VO_OFFSET; s1 = segs[seglist[-1]][1] + VO_OFFSET
    lines.append(dict(id=ln['id'], text=ln['text'], speech=[round(s0, 3), round(s1, 3)], words=[dict(w=q, t=round(t, 3)) for q, t in zip(words, wt)]))

F = lambda t: int(round(t * FPS))
for i, l in enumerate(lines):
    l['start'] = 0 if i == 0 else F(l['speech'][0] - LEAD)
    l['wf'] = [F(q['t']) - l['start'] for q in l['words']]   # frame perkataan, relatif kepada mula baris

def word(line_id, w, nth=0):
    l = lines[line_id - 1]; idx = [i for i, q in enumerate(l['words']) if re.sub(r'\W', '', q['w']).lower() == w][nth]
    return l['start'] + l['wf'][idx]
st = lambda i: lines[i - 1]['start']

end15 = F(lines[14]['speech'][1])
cues = {
    'drip1': 4, 'drip2': 26, 'tapStop': word(1, 'potong'), 'chip1hari': word(1, 'sehari'), 'pening': word(1, 'pening'),
    'tileMandi': word(2, 'mandi'), 'tileMasak': word(2, 'masak'), 'strike': word(2, 'susah'),
    'zoomB': st(3), 'pyramid': word(3, 'bina'), 'crumble': word(3, 'tanpa'),
    'four': word(4, 'empat'), 'fourOut': st(5) - 14,
    'card1': st(5) + 2, 'card2': st(6) + 2, 'card3': st(7) + 2, 'card4': st(8) + 2,
    'perasan': word(9, 'perasan'), 'lembah': word(9, 'lembah'),
    'wipeF': st(10), 'chipAir': word(10, 'air'), 'fish': word(11, 'ikan'), 'boat': word(12, 'laluan'),
    'zoomG': st(13), 'flood': word(13, 'banjir'), 'lumpur': word(13, 'lumpur'), 'sprout': word(13, 'pertanian'),
    'wipeH': st(14), 'row1': st(14) + 10, 'row2': st(14) + 18, 'row3': st(14) + 26, 'row4': st(14) + 34,
    'quiz': st(15), 'opt1': word(15, 'tamadun'), 'opt2': word(15, 'tamadun') + 6, 'opt3': word(15, 'tamadun') + 12, 'opt4': word(15, 'tamadun') + 18,
    'count3': end15 + 8,
}
cues['beatStop'] = cues['lembah'] - 26
cues['recede'] = cues['lumpur'] - 8
cues['count2'] = cues['count3'] + 26; cues['count1'] = cues['count2'] + 26; cues['end'] = cues['count1'] + 28
total = cues['end'] + 26
assert cues['flood'] + 16 <= cues['recede'], (cues['flood'], cues['recede'])
assert all(lines[i]['start'] < lines[i + 1]['start'] for i in range(14))

out = dict(fps=FPS, total=total, bpm=V1['bpm'], vo=dict(file='vo/vo_48k.wav', offset=VO_OFFSET),
           note='v2: masa ikut VO (scripts/align_vo.py). start = frame mula baris; wf = frame perkataan relatif kepada start (anggaran ikut aksara, bukan ASR).',
           lines=[dict(id=l['id'], start=l['start'], text=l['text'], speech=l['speech'], wf=l['wf']) for l in lines], cues=cues)
json.dump(out, open(os.path.join(ROOT, 'src', 'timeline.json'), 'w'), indent=1, ensure_ascii=False)
print(f'total {total} frame = {total / FPS:.2f} s')
for l in lines: print(f"L{l['id']:2d} start {l['start']:4d} ({l['start']/FPS:5.2f}s) suara {l['speech'][0]:5.2f}-{l['speech'][1]:5.2f}")
print({k: cues[k] for k in ['tapStop', 'pening', 'four', 'lembah', 'flood', 'recede', 'lumpur', 'sprout', 'count3', 'end']})
