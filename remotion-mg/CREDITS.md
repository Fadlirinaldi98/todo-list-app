# Credits — aset peta Short seg-01 (gaya peta animasi)

Semua gambar peta di `public/short/` berasal dari Wikimedia Commons (diunduh 2026-12-06):

| File lokal | Sumber | Lisensi |
|---|---|---|
| `public/short/map-world.jpg` | NASA Blue Marble 2002 (MODIS/Terra), via Wikimedia Commons `File:Blue Marble 2002.png` — https://commons.wikimedia.org/wiki/File:Blue_Marble_2002.png (versi 3840×1920, sedikit penajaman) | Public domain (NASA) |
| `public/short/map-run.jpg` | NASA ASTER — "Run Island, Indonesia (ASTER)", NASA/METI/AIST/Japan Space Systems & U.S./Japan ASTER Science Team, via Wikimedia Commons `File:Run Island, Indonesia (ASTER).jpg` — https://commons.wikimedia.org/wiki/File:Run_Island,_Indonesia_(ASTER).jpg (grading warna false-color → natural) | Public domain (NASA) |
| `public/short/map-manhattan.jpg` | "Downtown Manhattan Aerial 2008" oleh antoine fleitz (Calvin411), via Wikimedia Commons `File:Downtown Manhattan Aerial 2008.jpg` — https://commons.wikimedia.org/wiki/File:Downtown_Manhattan_Aerial_2008.jpg | CC BY-SA 4.0 |

Catatan lisensi: CC BY-SA 4.0 mewajibkan atribusi (baris di atas + keterangan di deskripsi video bila diterbitkan) dan share-alike untuk adaptasi gambar itu sendiri.

## Short 2 menit (seg-01 s.d. seg-04, standar produksi)

- Scene seg-02 (Sriwijaya), seg-03 (Yupa), dan seg-04 (Kutai) memakai ulang `map-world.jpg` yang sama (NASA Blue Marble, public domain). Panel Yupa, siluet sapi, garis sungai, dan rute laut digambar prosedural (SVG/CSS di `src/Short2Menit.tsx`) — tidak ada aset gambar baru.
- Koordinat pin & angka emphasis dari riset Gemini (2026-12-06, fakta sejarah umum): Palembang 2,9909°S 104,7565°E; Selat Malaka 1,3521°N 103,8198°E; Laut Jawa 5,7°S 110,0°E; Muara Kaman, Kutai Kartanegara 0,1606°S 116,7118°E; Sriwijaya ±600 tahun; 1.000+ biksu Buddha (catatan I-Tsing); 7 yupa; sedekah 20.000 ekor sapi oleh Mulawarman.
- Narasi `public/short/seg-0104.mp3` = gabungan audio seg-01..04 produksi run3 (TTS milik channel sendiri).

## VideoPanjang — video panjang run3 Remotion-first (1920×1080, 26.422 frame)

- Peta: `public/short/map-world.jpg` + `map-run.jpg` (NASA, public domain — lihat tabel di atas). Semua panel/diagram lain (Borobudur, pinisi, naskah, mesin tik, bendera, stadion, sidang) digambar prosedural SVG/CSS di `src/VideoPanjang.tsx`.
- Foto sisipan `public/long/photos/` (≤10% durasi) — dari Wikimedia Commons via arsip run3 (`SUMBER_LISENSI.md`), diperkecil maks 1150px:
  castello.jpg (Castello Plan, public domain) · yupa.jpg (Prasasti Yupa Kutai, Museum Nasional — CC BY-SA 4.0) · ship_relief.jpg (Borobudur Ship relief — CC BY-SA 3.0) · negarakertagama.jpg (public domain) · pelari.jpg (Pelari Mandar, Tropenmuseum — CC BY-SA 3.0) · pinisi_build.jpg (Building pinisi ship in South Sulawesi — CC BY 3.0) · diponegoro.jpg (Raden Saleh, public domain) · radya.jpg (Museum Radya Pustaka Surakarta — CC0) · cutnyak.jpg (Makam Cut Nyak Dien — CC BY-SA 4.0) · kartini.jpg (Potret R.A. Kartini, Tropenmuseum — CC BY-SA 3.0) · proklamasi.jpg (public domain) · fatmawati.jpg (Fatmawati Soekarno 1966 — CC0) · kaa.jpg (KAA Bandung 1955, public domain) · gbk.jpg (GBK Main Stadium interior — CC BY-SA 4.0) · sumpah.jpg (Museum Sumpah Pemuda — CC BY-SA 3.0; disiapkan, tidak tampil di komposisi final).
- Footage sisipan `public/long/footage-islands.mp4`: potongan 6 detik dari Pexels video 6003442 (Pexels License, gratis termasuk komersial, tanpa atribusi wajib), diperkecil 854×480 tanpa audio.
- Audio: narasi `public/long/seg-01..28.mp3` = audio TTS produksi run3 milik channel sendiri; `public/long/backsound-a.mp3` + `backsound-b.mp3` = backsound produksi run3 (sintesis sendiri, `make_backsound.py`), berkas 360 dtk yang sama dibagi dua paruh 180 dtk (satu berkas utuh terlalu besar untuk jalur push) dan di-loop sebagai pasangan.
