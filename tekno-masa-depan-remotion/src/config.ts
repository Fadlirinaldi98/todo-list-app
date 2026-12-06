// Visual configuration per segment — Tekno Masa Depan run1 (Remotion, 98% motion graphics).
// Facts/numbers come ONLY from the locked script (entry #007 / NASKAH.md).
export type BigSpec =
  | { kind: "count"; value: number; suffix: string; label: string }
  | { kind: "text"; text: string; label: string };

export interface SegCfg {
  template: string;
  headline: string;
  big?: BigSpec;
  image?: string; // file in public/img
  fit?: "cover" | "contain";
  accent: string;
}

const A = ["#22D3EE", "#A78BFA", "#FBBF24", "#F472B6", "#34D399", "#60A5FA"];
const pick = (i: number) => A[(i - 1) % A.length];

export const CFG: Record<number, SegCfg> = {
  1: { template: "dish", headline: "PENISILIN — DARI PIRING KOTOR", big: { kind: "text", text: "RATUSAN JUTA JIWA", label: "TERSELAMATKAN OLEH JAMUR" }, accent: pick(1) },
  2: { template: "waves", headline: "MICROWAVE — COKELAT MELELEH DI SAKU", big: { kind: "text", text: "1945", label: "TAHUN COKELAT ITU MELELEH" }, accent: pick(2) },
  3: { template: "stack", headline: "KERIPIK KENTANG — SINDIRAN SANG KOKI", big: { kind: "text", text: "SETIPIS KERTAS", label: "IRISAN DARI AMARAH" }, accent: pick(3) },
  4: { template: "lock", headline: "VELCRO — DARI BULU ANJING", big: { kind: "text", text: "RATUSAN KAIT KECIL", label: "MENIRU BIJI TANAMAN" }, accent: pick(4) },
  5: { template: "pot", headline: "KARET VULKANISIR — TUMPAH DI KOMPOR", big: { kind: "text", text: "1839", label: "KECELAKAAN DAPUR GOODYEAR" }, accent: pick(5) },
  6: { template: "burst", headline: "SAKARIN — LUPA CUCI TANGAN", big: { kind: "text", text: "RATUSAN KALI", label: "LEBIH MANIS DARIPADA GULA" }, accent: pick(6) },
  7: { template: "notes", headline: "POST-IT — LEM YANG DIANGGAP GAGAL", big: { kind: "text", text: "LEM GAGAL", label: "JUSTRU JADI LEGENDA MEJA KERJA" }, accent: pick(1) },
  8: { template: "scan", headline: "SINAR-X — LAYAR MENYALA ANEH", big: { kind: "text", text: "1895", label: "FOTO TULANG PERTAMA" }, image: "card-xray.png", fit: "contain", accent: pick(2) },
  9: { template: "fall", headline: "TEFLON — GAS YANG MEMBEKU", big: { kind: "text", text: "1938", label: "TABUNG GAS JADI BUBUK LICIN" }, accent: pick(3) },
  10: { template: "fizz", headline: "COCA-COLA — AWALNYA OBAT", big: { kind: "text", text: "5 SEN", label: "HARGA SEGELAS PERTAMANYA" }, accent: pick(4) },
  11: { template: "bounce", headline: "SILLY PUTTY — KARET PERANG YANG GAGAL", big: { kind: "text", text: "1943", label: "GUMPALAN GAGAL JADI MAINAN" }, accent: pick(5) },
  12: { template: "bars", headline: "STAINLESS STEEL — DITEMUKAN DI SAMPAH", big: { kind: "text", text: "BELASAN PERSEN", label: "KROMIUM PENYELAMAT BAJA" }, accent: pick(6) },
  13: { template: "ecg", headline: "PACEMAKER — SALAH PASANG KOMPONEN", big: { kind: "text", text: "SALAH PASANG", label: "MALAH MENIRU DETAK JANTUNG" }, accent: pick(1) },
  14: { template: "radar", headline: "RADAR — MATA ELEKTRONIK", big: { kind: "text", text: "GELOMBANG RADIO", label: "MEMANDU KAPAL & PESAWAT" }, accent: pick(2) },
  15: { template: "crack", headline: "KACA PENGAMAN — LABU YANG JATUH", big: { kind: "text", text: "1903", label: "RETAK, TAPI TIDAK PECAH" }, accent: pick(3) },
  16: { template: "flame", headline: "KOREK API — SATU GESEKAN", big: { kind: "text", text: "1827", label: "API TANPA BATU LAGI" }, accent: pick(4) },
  17: { template: "fall", headline: "DINAMIT — DARI DUKA ALFRED NOBEL", big: { kind: "text", text: "1867", label: "NITROGLISERIN DIJINAKKAN" }, accent: pick(5) },
  18: { template: "tube", headline: "LAMPU NEON — TABUNG GAS MENYALA", big: { kind: "text", text: "1910", label: "PARIS MENYALA ORANYE" }, accent: pick(6) },
  19: { template: "plate", headline: "FOTOGRAFI — MENANGKAP CAHAYA", big: { kind: "text", text: "1826", label: "FOTO PERTAMA DI DUNIA" }, accent: pick(1) },
  20: { template: "waves", headline: "TELEPON — PANGGILAN PERTAMA", big: { kind: "text", text: "1876", label: "\"TUAN WATSON, KEMARILAH\"" }, accent: pick(2) },
  21: { template: "network", headline: "INTERNET — PESAN PERTAMA CUMA \"LO\"", big: { kind: "text", text: "1969", label: "EMPAT UNIVERSITAS TERHUBUNG" }, image: "card-arpanet.png", accent: pick(3) },
  22: { template: "network", headline: "WORLD WIDE WEB — DIBAGIKAN GRATIS", big: { kind: "text", text: "1989", label: "HALAMAN SALING TERHUBUNG" }, accent: pick(4) },
  23: { template: "orbit", headline: "GPS — TEKNOLOGI MILITER JADI UMUM", big: { kind: "text", text: "30+ SATELIT", label: "MEMANDU KAMU TIAP HARI" }, accent: pick(5) },
  24: { template: "grid", headline: "LAYAR SENTUH — TIDUR 40 TAHUN", big: { kind: "text", text: "SEJAK 1960-AN", label: "MENUNGGU MOMENNYA" }, accent: pick(6) },
  25: { template: "bars", headline: "BATERAI LITHIUM-ION — DARI RISET SABAR", big: { kind: "text", text: "1991", label: "SONY MENJUALNYA PERTAMA KALI" }, accent: pick(1) },
  26: { template: "stack", headline: "PRINTER 3D — LAPIS DEMI LAPIS", big: { kind: "text", text: "1984", label: "DARI RESIN CAIR JADI BENDA" }, accent: pick(2) },
  27: { template: "grid", headline: "KODE QR — DARI PAPAN GO", big: { kind: "text", text: "RIBUAN KARAKTER", label: "DALAM SATU KOTAK KECIL" }, accent: pick(3) },
};
