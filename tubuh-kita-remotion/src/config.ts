// Visual configuration per segment — Tubuh Kita run2 (Remotion, 90% motion graphics).
// Facts/numbers come ONLY from the locked script (entry #015 / SEGMENTS.md run1).
export type BigSpec =
  | { kind: "count"; value: number; suffix: string; label: string }
  | { kind: "text"; text: string; label: string };

export interface SegCfg {
  template: string;
  headline: string;
  big?: BigSpec;
  image?: string; // file in public/img
  region?: string; // brain region key for template "brain"
  accent: string;
}

export const ACCENTS = ["#22D3EE", "#A78BFA", "#FBBF24", "#F472B6", "#34D399"];

export const CFG: Record<number, SegCfg> = {
  1: { template: "network", headline: "KONEKSI LEBIH BANYAK DARI BINTANG", big: { kind: "count", value: 86, suffix: " MILIAR", label: "NEURON DI KEPALAMU" }, image: "ai-neuron-network.jpg", accent: "#22D3EE" },
  2: { template: "network", headline: "JALUR PESAN TANPA HENTI", big: { kind: "text", text: "RATUSAN TRILIUN", label: "SINAPSIS / KONEKSI ANTAR NEURON" }, image: "wk_synapse.jpg", accent: "#A78BFA" },
  3: { template: "signal", headline: "SECEPAT MOBIL BALAP", big: { kind: "count", value: 300, suffix: " KM/JAM", label: "KECEPATAN SINYAL SARAF" }, image: "wk_neuron.jpg", accent: "#FBBF24" },
  4: { template: "bars", headline: "ORGAN KECIL, BAHAN BAKAR RAKSASA", big: { kind: "count", value: 20, suffix: "%", label: "ENERGI TUBUH DIPAKAI OTAK" }, accent: "#34D399" },
  5: { template: "brain", region: "all", headline: "BEDAH OTAK BISA SAAT PASIEN SADAR", big: { kind: "count", value: 0, suffix: "", label: "RESEPTOR SAKIT DI OTAK" }, image: "wk_mri.jpg", accent: "#F472B6" },
  6: { template: "blocks", headline: "BUKAN REKAMAN VIDEO", big: { kind: "text", text: "DIBANGUN ULANG", label: "INGATAN DISUSUN LAGI TIAP KALI DIINGAT" }, image: "ai-memory-drawers.jpg", accent: "#22D3EE" },
  7: { template: "wave", headline: "OTAK LEMBUR SAAT KAMU TIDUR", big: { kind: "text", text: "FASE REM", label: "MIMPI PALING HIDUP TERJADI DI SINI" }, image: "ai-dream-brain.jpg", accent: "#A78BFA" },
  8: { template: "network", headline: "MASA PEMBANGUNAN TERBESAR", big: { kind: "text", text: "JUTAAN KONEKSI BARU", label: "TERBENTUK DI TAHUN-TAHUN PERTAMA" }, image: "wk_baby.jpg", accent: "#FBBF24" },
  9: { template: "network", headline: "OTAK BISA DIBENTUK ULANG", big: { kind: "text", text: "NEUROPLASTISITAS", label: "BELAJAR MENGUBAH STRUKTUR OTAK" }, image: "ai-brain-maze.jpg", accent: "#34D399" },
  10: { template: "facescan", headline: "BELUM SEMPAT SADAR, SUDAH KENAL", big: { kind: "text", text: "SEPERSEKIAN DETIK", label: "WAKTU OTAK MENGENALI WAJAH" }, image: "wk_eye.jpg", accent: "#F472B6" },
  11: { template: "brain", region: "hipotalamus", headline: "PUSAT KOMANDO YANG SUNYI", big: { kind: "text", text: "HIPOTALAMUS", label: "ATUR LAPAR, HAUS, SUHU & TIDUR" }, image: "wk_brain.jpg", accent: "#22D3EE" },
  12: { template: "nose", headline: "ADA DI DEPAN MATA, TAPI DIHAPUS", big: { kind: "text", text: "DIHAPUS OTAK", label: "HIDUNGMU DISARING DARI PANDANGAN" }, image: "ai-eye-blindspot.jpg", accent: "#A78BFA" },
  13: { template: "brain", region: "amigdala", headline: "ALARM YANG TAK MENUNGGU IZIN", big: { kind: "text", text: "LAWAN ATAU LARI", label: "RESPONS AMIGDALA SAAT BAHAYA" }, image: "wk_amygdala.jpg", accent: "#FBBF24" },
  14: { template: "wave", headline: "TOMBOL KIMIA DI KEPALAMU", big: { kind: "text", text: "DOPAMIN", label: "ZAT KESENANGAN DARI MUSIK FAVORIT" }, image: "ai-spotlight.jpg", accent: "#F472B6" },
  15: { template: "venn", headline: "PATAH HATI ITU SAKIT SUNGGUHAN", big: { kind: "text", text: "AREA YANG SAMA", label: "SAKIT EMOSI & FISIK TUMPANG TINDIH" }, accent: "#34D399" },
  16: { template: "gauge", headline: "BEGADANG = OTAK LOWBAT", big: { kind: "text", text: "BATERAI HABIS", label: "INGATAN & EMOSI KACAU KURANG TIDUR" }, image: "wk_eeg.jpg", accent: "#22D3EE" },
  17: { template: "brain", region: "hipokampus", headline: "PUSAT INGATAN YANG TERUS DIPERBARUI", big: { kind: "text", text: "NEURON BARU LAHIR", label: "DI HIPOKAMPUS, SEUMUR HIDUP" }, image: "wk_hippocampus.jpg", accent: "#A78BFA" },
  18: { template: "facescan", headline: "TAHU TEMAN SEDIH TANPA DIKATAKAN", big: { kind: "text", text: "EMPATI KOGNITIF", label: "MEMBACA PIKIRAN LEWAT EKSPRESI" }, image: "ai-mirror-superior.jpg", accent: "#FBBF24" },
  19: { template: "bodymap", headline: "COBA SENDIRI: GELI NGGAK?", big: { kind: "text", text: "TIDAK GELI", label: "OTAK MEREDAM SENTUHAN SENDIRI" }, image: "wk_tickle.jpg", accent: "#34D399" },
  20: { template: "illusion", headline: "GARIS SAMA, TERLIHAT BEDA", big: { kind: "text", text: "JALAN PINTAS", label: "OTAK MENEBAK GAMBAR DARI PENGALAMAN" }, accent: "#F472B6" },
  21: { template: "bodymap", headline: "SUDAH TIDAK ADA, MASIH TERASA", big: { kind: "text", text: "TANGAN HANTU", label: "PETA TUBUH DI OTAK MASIH AKTIF" }, image: "ai-brain-puppet.jpg", accent: "#22D3EE" },
  22: { template: "scent", headline: "AROMA LANGSUNG KE MASA KECIL", big: { kind: "text", text: "BAU = EMOSI", label: "JALUR TERCEPAT KE PUSAT INGATAN" }, image: "wk_smell.jpg", accent: "#A78BFA" },
  23: { template: "gauge", headline: "PASOKAN TAK BOLEH PUTUS", big: { kind: "text", text: "HITUNGAN MENIT", label: "OTAK RUSAK TANPA GLUKOSA & OKSIGEN" }, image: "ai-placebo-pill.jpg", accent: "#FBBF24" },
  24: { template: "brain", region: "multi", headline: "SATU TAWA, PULUHAN AREA KERJA", big: { kind: "text", text: "SEMUA AKTIF", label: "EMOSI + GERAKAN + SUARA + INGATAN" }, image: "wk_laugh.jpg", accent: "#34D399" },
  25: { template: "agebar", headline: "PENGAMBIL KEPUTUSAN TERAKHIR MATANG", big: { kind: "count", value: 25, suffix: " TAHUN", label: "USIA OTAK SELESAI DIRAKIT" }, image: "wk_teen.jpg", accent: "#F472B6" },
  26: { template: "breathe", headline: "DUDUK DIAM, OTAK BERLATIH", big: { kind: "text", text: "LATIH STRESMU", label: "MEDITASI MENGUBAH AREA STRES" }, image: "wk_meditation.jpg", accent: "#22D3EE" },
  27: { template: "chip", headline: "MESIN PALING LUAR BIASA = OTAKMU", big: { kind: "text", text: "TAK TERTANDINGI", label: "KOMPUTER TAK BISA MENIRU OTAK" }, image: "ai-brain-computer.jpg", accent: "#A78BFA" },
};
