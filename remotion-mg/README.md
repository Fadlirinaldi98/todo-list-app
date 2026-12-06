# remotion-mg — Motion Graphics Remotion (Sisi Terang style)

Paket motion grafis untuk pipeline CapCut × Remotion. Remotion membuat semua
motion grafis; render video overlay berjalan di **GitHub Actions** (bukan VM
lokal) dan selalu **2K (2560×1440)** — aturan user 2026-12-06.

## Isi

- `src/` — komponen Remotion 4 (desain kanvas 1920×1080, diskalakan ×4/3 persis
  ke komposisi 2560×1440 lewat `ScaleCanvas`):
  - `LowerThird.tsx` — kartu judul kisah (slide+fade, 3,5 dtk)
  - `Emphasis.tsx` — teks angka/fakta besar kuning (scale-pop + count-up, 4 dtk)
  - `DiagramShow.tsx` — presentasi diagram full-frame (Ken Burns, 6 dtk)
  - Font: Montserrat lokal di `public/fonts/` (ExtraBold/SemiBold/Bold).
- `render-all.mjs` — render semua overlay untuk video tes **Kisah Sejarah
  Dunia run3** (28 lower-third + 12 emphasis + 3 diagram = 43 klip) sebagai
  **ProRes 4444 MOV ber-alpha** (yuva444p10le) ke `kisah-sejarah-run3/`,
  sekaligus menulis `manifest.json` (file, start, durasi, tipe, segmen).
  - Catatan: VP9 WebM di Remotion 4.0.548 terbukti menghilangkan alpha
    (output yuv420p) pada uji lokal — karena itu ProRes 4444 dipakai.
  - Props per klip WAJIB lewat `selectComposition({inputProps})`
    (di versi ini `inputProps` pada `renderMedia`/`renderStill` diabaikan).
- `stills.mjs` — verifikasi murah lokal: render still PNG 2560×1440 RGBA.
- `.github/workflows/render-motion-graphics.yml` — workflow render di GitHub.

## Penempatan di repo

Repo tujuan: **Fadlirinaldi98/todo-list-app** (mengikuti pola tts-ardi.yml).

- Proyek ini → `<repo>/remotion-mg/`
- Workflow → `<repo>/.github/workflows/render-motion-graphics.yml`
  (langkah-langkahnya memakai `working-directory: remotion-mg`)

Jalankan dari tab Actions → "Render Motion Graphics — Kisah Sejarah run3
(Remotion 2K)" → Run workflow. Hasilnya 3 artifact:
`mg-kisah-sejarah-run3-lowerthird`, `mg-kisah-sejarah-run3-emphasis`,
`mg-kisah-sejarah-run3-diagram-manifest` (retensi 30 hari).

## Lokal (khusus stills / darurat)

```bash
npm install
REMOTION_BROWSER=<path-chrome-headless-shell> TMPDIR=$PWD/.tmp node stills.mjs
```

Render video penuh di VM lokal TIDAK dilakukan (keputusan user: CPU GitHub).
