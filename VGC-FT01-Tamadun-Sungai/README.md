# VGC-FT01 · Motion Ad Fast Track — "Tamadun & Sungai"

**Status: FINAL v1** (preview v1 diluluskan 2026-12-19).

- Final: `final/VGC-FT01_TamadunSungai_Final_v1.mp4`, 1080×1920 portrait, 30 fps, 34.1 s. Frame video sama dengan preview yang diluluskan (MD5 stream video padan).
- Audio master berasingan: `final/VGC-FT01_TamadunSungai_audio_master.wav` (48 kHz, 24-bit)
- Sari kata: `final/VGC-FT01_TamadunSungai_Final_v1.srt` (15 baris skrip, masa ikut timeline)
- Preview lama diarkib: `archive/VGC-FT01_TamadunSungai_preview_v1.mp4`
- Audience: pelajar Tingkatan 1. Objektif: Awareness–Edutainment. Jenis: 100% motion, text-led (tiada VO)

## v2 — dengan VO (PREVIEW, menunggu approval)
- Preview: `preview/VGC-FT01_TamadunSungai_preview_v2_VO.mp4`, 51.6 s (1548 frame). Final v1 (text-led) tidak diubah.
- VO: rakaman ElevenLabs "Aina – Soft, Friendly and Encouraging" yang diberi (`vo/vo_source.mp3`, 47.9 s). Tidak dipercepat, tidak dipotong. Diletak pada 0.10 s.
- Sync: `scripts/align_vo.py` kesan 20 segmen ucapan (jeda >= 0.18 s) dan petakan ke 15 baris. Masa setiap perkataan **dianggar** ikut panjang aksara dalam segmen. ASR tidak dapat dijalankan (hos model disekat dalam sesi), jadi ketepatan wording VO dan masa per perkataan belum disahkan.
- Sari kata gaya karaoke: perkataan belum disebut 35% opacity. Cue grafik dipasang pada perkataan (contoh "potong", "pening", "empat", "lembah", "banjir", "lumpur").
- Audio: VO melalui HPF 80 Hz, EQ ringan, kompresi 3:1, ~-16 LUFS. Muzik di-duck -8 dB ikut envelope suara (median 15.1 dB di bawah suara), SFX -3 dB. Lag VO diproses lawan asal: 0 ms.
- Master: -13.6 LUFS, true peak -3.3 dBTP, 0 frame hitam, tiada senyap > 0.35 s.
- Timeline v1 disimpan: `archive/timeline_v1_textled.json`.

## Bahan yang digunakan
| Bahan | Sumber | Guna |
|---|---|---|
| Skrip (15 baris) | Google Doc "skrip claude" (folder Drive) | Wording dikekalkan huruf demi huruf (`reference/skrip_asal.txt`) |
| Slide peta minda "4 lokasi tamadun awal dunia" | Screenshot dalam folder Drive (post FB pihak ketiga) | **Rujukan sahaja.** Kandungan, layout peta minda dan warna ikut tamadun dilukis semula guna kod. Gambar asal TIDAK dimasukkan dalam video. Fail asal kekal dalam Drive; salinan crop tempatan tidak di-commit sebab hak cipta pihak ketiga. |
| VGC Master Knowledge | Folder Drive | Timing, warna, tipografi, audio, QC |

## Visual direction: "Sketchnote Peta Minda"
Diambil daripada slide supaya video selari dengan bahan kelas.
- **Look:** kertas krim bertitik, garisan dakwat gaya lukisan tangan (penapis "boil" halus), ikon doodle.
- **Warna:** latar `#FBF1DC` · dakwat `#1F2430` · struktur/sungai `#2F9BD8` · accent highlighter `#FFC928` (kata kunci sahaja) · pangkah `#E8453C` (hook sahaja) · warna tamadun: Mesir `#2D5BD7`, Mesopotamia `#8A4FD1`, Indus `#E0457B`, Huang He `#E8582A`.
- **Tipografi (OFL):** Baloo 2 (tajuk/kad), Nunito 800 (sari kata 64 px), Kalam (label sungai, gaya tulisan tangan macam slide).
- **Penekanan:** satu bentuk sahaja, iaitu highlighter kuning.
- **Motion:** entrance 0.2–0.3 s dengan overshoot, slow push +3% setiap babak, punch-in pada slam. Transisi guna 3 keluarga: hard cut, zoom-through, gelombang sungai.
- **Slam (3):** "4 lokasi", "lembah sungai", kotak kuiz. **Flash (3):** frame 0, lembah sungai, kuiz.

## Flow (Hook → Persoalan → Penerangan → Contoh → Takeaway)
| Masa | Baris | Visual |
|---|---|---|
| 0.0–4.5 s | 1–2 Hook | Paip menitis → berhenti (pangkah), kalendar "1", muka pening → mandi & masak dipangkah |
| 4.5–6.9 s | 3 Persoalan | Padang pasir kering, piramid dilukis lalu retak, tanda "?" |
| 6.9–18.1 s | 4–9 Penerangan | Peta minda dibina cabang demi cabang (ikut slide); setiap tamadun + sungai + ilustrasi. Mesopotamia dilukis dengan **dua sungai** sebagai petunjuk kuiz. Beat-stop → slam "lembah sungai" |
| 18.1–24.3 s | 10–12 Contoh | Sungai mengalir: ① air + tanaman, ② ikan melompat, ③ bot berdagang |
| 24.3–27.2 s | 13 Contoh | Keratan rentas Sungai Nil: banjir naik → surut → lapisan lumpur → tunas tumbuh |
| 27.2–29.3 s | 14 Takeaway | Senarai tamadun → sungai |
| 29.3–34.1 s | 15 Kuiz | Soalan dalam kotak, 4 pilihan, kiraan 3-2-1. Jawapan sengaja tidak didedahkan |

## Audio (procedural, `scripts/audio.py`, tiada sampel luar)
112.5 BPM, D major (I–vi–IV–V), marimba + bass + kick/clap/hat + pad.
Perkembangan: intro ringan → groove (baris 4) → **beat-stop 0.68 s** sebelum "lembah sungai" → groove → bahagian Nil lebih lembut → groove → kuiz (pad + woodblock) → resolve + ding.
SFX ikut cue yang sama dengan visual (`src/timeline.json`): drip, thud, pop, impact, whoosh, scribble, splash, riser, tick, ding.
Tiada VO, jadi muzik tidak di-duck. Kalau tambah VO nanti, duck muzik −6 hingga −9 dB ikut envelope suara.

## Cara edit / render
```bash
npm install                      # dependency tempatan sahaja
python3 -m venv .venv && .venv/bin/pip install numpy
npx remotion studio              # preview interaktif
npm run render                   # -> out/video_muted.mp4
.venv/bin/python scripts/audio.py
./scripts/finalize.sh final/NAMA.mp4   # master -14 LUFS + mux
```
- Wording dan masa: `src/timeline.json` (satu sumber untuk visual dan audio; `{kata}` = highlighter)
- Warna/font: `src/theme.ts` · Babak: `src/scenes.tsx` · Ikon doodle: `src/icons.tsx`

## QC yang benar-benar dijalankan (pada fail akhir)
- Teks skrin dibanding dengan skrip secara programatik: 15/15 baris sama. Baris 5–8 dan 15 dipaparkan dalam grafik (kad peta minda / kotak kuiz), bukan sari kata, supaya tiada dua teks bersaing. Kad peta minda guna label "Tamadun …" ikut slide.
- Contact sheet setiap 1 s dan 0.5 s, jalur frame di setiap potongan, still penuh setiap babak (`qc/`)
- blackdetect: 0 frame hitam
- 1080×1920, 30 fps CFR, 1024 frame, H.264 High yuv420p, BT.709 TV range ditag, AAC-LC 48 kHz stereo 256 kb/s, +faststart
- Loudness bersepadu −14.4 LUFS, true peak −2.7 dBTP, tiada clipping
- Senyap terpanjang < −50 dB: 0.68 s (beat-stop yang disengajakan)

## BELUM disahkan
- **Pas dengar manusia.** Audio cuma diukur, belum didengar. Dengar dengan fon kepala dan speaker telefon.
- Pas tonton penuh di telefon sebenar (kelajuan bacaan untuk pelajar Ting. 1)
- Paparan dalam app platform (UI TikTok/Reels/Shorts)
- Lesen Remotion untuk situasi anda (percuma untuk individu/syarikat kecil menurut nota sumber; semak terma semasa)
- Hak guna slide rujukan pihak ketiga. Video ni tak guna gambar tu, tapi layout dia diilhamkan daripada slide tersebut
