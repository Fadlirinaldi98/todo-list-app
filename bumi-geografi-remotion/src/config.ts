// Konfigurasi 26 segmen video panjang "26 Kota Paling Ekstrem di Dunia"
// (stok #021, kategori geografi & tempat ekstrem) — Bumi & Geografi run1.
// 98% motion grafis SVG beranimasi; foto lisensi bebas hanya di 4 segmen
// (7, 12, 14, 15), masing-masing tampil +-4,4 detik di awal segmennya
// (total sisipan +-17,6 detik dari +-889 detik = di bawah 2%).

export type BigSpec = {
  value?: number; // bila ada, angka di-count-up
  staticText?: string; // bila ada, teks statis besar
  suffix?: string;
  label: string;
};

export type SegCfg = {
  id: number;
  city: string;
  country: string;
  template:
    | "map" | "cross" | "sun" | "rain" | "houses" | "lake" | "caldera"
    | "cliff" | "altitude" | "stones" | "tower" | "pop" | "canal";
  variant?: string;
  accent: string;
  photo?: string; // nama file di public/img/
  big?: BigSpec;
};

export const SEGS: SegCfg[] = [
  { id: 1, city: "Norilsk", country: "Rusia", template: "map", variant: "cold", accent: "#7dd3fc",
    big: { staticText: "DI BAWAH −50°C", label: "SUHU MUSIM DINGIN EKSTREM" } },
  { id: 2, city: "Yakutsk", country: "Rusia", template: "cross", variant: "permafrost", accent: "#93c5fd",
    big: { staticText: "−38°C", label: "SUHU RATA-RATA BULAN JANUARI" } },
  { id: 3, city: "Tromsø", country: "Norwegia", template: "sun", variant: "polar", accent: "#fbbf24",
    big: { staticText: "24 JAM", label: "SIANG ATAU MALAM TOTAL" } },
  { id: 4, city: "Utqiagvik", country: "Alaska, AS", template: "sun", variant: "night65", accent: "#a5b4fc",
    big: { value: 65, suffix: " HARI", label: "TANPA MATAHARI TERBIT" } },
  { id: 5, city: "Aswan", country: "Mesir", template: "rain", accent: "#38bdf8",
    big: { staticText: "<1 MM", label: "HUJAN PER TAHUN" } },
  { id: 6, city: "Kairouan", country: "Tunisia", template: "houses", variant: "desert", accent: "#f59e0b" },
  { id: 7, city: "Venesia", country: "Italia", template: "cross", variant: "piles", accent: "#2dd4bf", photo: "venice.jpg",
    big: { value: 100, suffix: " RIBU+", label: "TIANG KAYU PENOPANG KOTA" } },
  { id: 8, city: "Matera", country: "Italia", template: "cross", variant: "cave", accent: "#fbbf24" },
  { id: 9, city: "Chefchaouen", country: "Maroko", template: "houses", variant: "blue", accent: "#60a5fa" },
  { id: 10, city: "Rothenburg", country: "Jerman", template: "houses", variant: "wall", accent: "#f87171" },
  { id: 11, city: "Hallstatt", country: "Austria", template: "lake", accent: "#34d399" },
  { id: 12, city: "Santorini", country: "Yunani", template: "caldera", accent: "#f472b6", photo: "santorini.jpg" },
  { id: 13, city: "Derinkuyu", country: "Kapadokia, Turki", template: "cross", variant: "layers", accent: "#fb923c",
    big: { value: 20, suffix: " RIBU", label: "ORANG BISA TINGGAL DI BAWAH TANAH" } },
  { id: 14, city: "Petra", country: "Yordania", template: "cliff", accent: "#fda4af", photo: "petra.jpg",
    big: { value: 2000, suffix: " TAHUN+", label: "USIA PAHATAN DI TEBING BATU" } },
  { id: 15, city: "Machu Picchu", country: "Peru", template: "altitude", accent: "#4ade80", photo: "machu.jpg",
    big: { value: 2430, suffix: " M", label: "DI ATAS PERMUKAAN LAUT" } },
  { id: 16, city: "Cusco", country: "Peru", template: "stones", accent: "#facc15" },
  { id: 17, city: "Lhasa", country: "Tibet", template: "altitude", accent: "#f472b6",
    big: { value: 3650, suffix: " M", label: "KETINGGIAN KOTA LHASA" } },
  { id: 18, city: "El Alto", country: "Bolivia", template: "altitude", accent: "#38bdf8",
    big: { value: 4000, suffix: "+ M", label: "KOTA BESAR DI ATAS AWAN" } },
  { id: 19, city: "Quito", country: "Ekuador", template: "map", variant: "equator", accent: "#fbbf24" },
  { id: 20, city: "Reykjavik", country: "Islandia", template: "map", variant: "north", accent: "#34d399" },
  { id: 21, city: "Ushuaia", country: "Argentina", template: "map", variant: "south", accent: "#93c5fd",
    big: { value: 1000, suffix: " KM", label: "KE SEMENANJUNG ANTARTIKA" } },
  { id: 22, city: "Longyearbyen", country: "Svalbard", template: "cross", variant: "grave", accent: "#e2e8f0" },
  { id: 23, city: "Whittier", country: "Alaska, AS", template: "tower", accent: "#fbbf24",
    big: { value: 1, suffix: " GEDUNG", label: "UNTUK HAMPIR SEMUA WARGA" } },
  { id: 24, city: "Monowi", country: "Nebraska, AS", template: "pop", accent: "#4ade80",
    big: { value: 1, suffix: " ORANG", label: "PENDUDUK SEKALIGUS WALI KOTA" } },
  { id: 25, city: "Giethoorn", country: "Belanda", template: "canal", accent: "#2dd4bf",
    big: { value: 0, suffix: " JALAN RAYA", label: "SEMUA LEWAT KANAL" } },
  { id: 26, city: "Coober Pedy", country: "Australia", template: "cross", variant: "opal", accent: "#fb923c",
    big: { value: 40, suffix: "°C", label: "PANAS PERMUKAAN GURUN" } },
];
