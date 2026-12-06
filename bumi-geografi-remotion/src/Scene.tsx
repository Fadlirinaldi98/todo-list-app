import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT_FAMILY } from "./fonts";
import type { SegCfg } from "./config";

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
// pseudo-random deterministik dari indeks (stabil antar render)
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- latar geografis: gratikul + titik hanyut ----------
export const GeoField: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= W; x += 200) {
    lines.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={H} stroke="#ffffff" strokeOpacity={0.045} strokeWidth={1} />);
  }
  for (let y = 0; y <= H; y += 200) {
    lines.push(<line key={`h${y}`} x1={0} y1={y} x2={W} y2={y} stroke="#ffffff" strokeOpacity={0.045} strokeWidth={1} />);
  }
  const dots = Array.from({ length: 42 }, (_, i) => {
    const bx = rnd(i * 3 + 1) * W;
    const by = rnd(i * 3 + 2) * H;
    const dx = Math.sin(frame * 0.008 + i * 1.7) * 26;
    const dy = Math.cos(frame * 0.006 + i * 2.3) * 20;
    return (
      <circle key={i} cx={bx + dx} cy={by + dy} r={2 + rnd(i) * 3}
        fill={i % 5 === 0 ? accent : "#7dd3fc"} opacity={0.14 + rnd(i * 7) * 0.22} />
    );
  });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg, #081120 0%, #0c1f33 55%, #0a2e3f 100%)" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {lines}
        {dots}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- chip judul + nama kota ----------
const Headline: React.FC<{ cfg: SegCfg; k: number }> = ({ cfg, k }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  return (
    <div style={{
      position: "absolute", left: 64 * k, top: 42 * k, opacity: s,
      transform: `translateX(${interpolate(s, [0, 1], [-46 * k, 0])}px)`,
    }}>
      <div style={{
        display: "inline-block", background: cfg.accent, color: "#08202e",
        fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 27 * k,
        padding: `${7 * k}px ${18 * k}px`, borderRadius: 999,
        letterSpacing: 1.5,
      }}>
        FAKTA {cfg.id} / 26
      </div>
      <div style={{
        fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 66 * k, color: "#ffffff",
        marginTop: 12 * k, textShadow: "0 4px 22px rgba(0,0,0,0.65)", lineHeight: 1.04,
      }}>
        {cfg.city}
      </div>
      <div style={{
        fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 31 * k,
        color: "rgba(255,255,255,0.85)", marginTop: 4 * k,
        textShadow: "0 2px 10px rgba(0,0,0,0.6)",
      }}>
        {cfg.country}
      </div>
    </div>
  );
};

// ---------- teks penegas angka besar (gaya Sisi Terang) ----------
const BigOverlay: React.FC<{ cfg: SegCfg; dur: number; k: number; vertical: boolean }> = ({ cfg, dur, k, vertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!cfg.big) return null;
  const p = frame / dur;
  const vis = p > 0.30 && p < 0.88 ? 1 : 0;
  const s = spring({ frame: frame - Math.floor(dur * 0.30), fps, config: { damping: 13, stiffness: 150 } });
  const val = cfg.big.value !== undefined
    ? Math.round(interpolate(clamp01((p - 0.30) / 0.18), [0, 1], [0, cfg.big.value], { extrapolateRight: "clamp" }))
    : null;
  const main = cfg.big.staticText ?? `${(val ?? 0).toLocaleString("id-ID")}${cfg.big.suffix ?? ""}`;
  return (
    <div style={{
      position: "absolute", left: 0, right: 0, bottom: (vertical ? 96 : 246) * k,
      textAlign: "center", opacity: vis ? s : 0,
      transform: `scale(${interpolate(s, [0, 1], [0.7, 1])})`,
      pointerEvents: "none",
    }}>
      <div style={{
        display: "inline-block", background: "rgba(4,20,32,0.78)",
        border: `${3 * k}px solid ${cfg.accent}`, borderRadius: 22 * k,
        padding: `${16 * k}px ${40 * k}px`,
      }}>
        <div style={{
          fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 104 * k,
          color: cfg.accent, lineHeight: 1.02, whiteSpace: "nowrap",
        }}>
          {main}
        </div>
        <div style={{
          fontFamily: FONT_FAMILY, fontWeight: 700, fontSize: 30 * k,
          color: "#ffffff", letterSpacing: 2.5, marginTop: 8 * k,
        }}>
          {cfg.big.label}
        </div>
      </div>
    </div>
  );
};

// ---------- kartu foto lisensi bebas (maks 2%, di luar zona subtitle) ----------
const PhotoCard: React.FC<{ cfg: SegCfg; k: number; vertical: boolean }> = ({ cfg, k, vertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!cfg.photo) return null;
  // tampil frame 8..140 (4,4 detik) di awal segmen
  const sIn = spring({ frame: frame - 8, fps, config: { damping: 15, stiffness: 130 } });
  const out = interpolate(frame, [126, 140], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const op = Math.min(sIn, out);
  if (frame < 6 || frame > 142 || op <= 0) return null;
  const bottomOff = vertical ? 120 : 230; // design px dari dasar panel
  return (
    <div style={{
      position: "absolute", left: 370 * k, top: (1080 - bottomOff - 400) * k,
      width: 1180 * k, height: 400 * k, borderRadius: 20 * k, overflow: "hidden",
      border: `${4 * k}px solid rgba(255,255,255,0.85)`,
      boxShadow: "0 18px 50px rgba(0,0,0,0.55)", opacity: op,
      transform: `scale(${interpolate(sIn, [0, 1], [0.92, 1.03])})`,
    }}>
      <Img src={staticFile(`img/${cfg.photo}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};

// ---------- subtitle video panjang ----------
export const SubtitleLine: React.FC<{ text: string }> = ({ text }) => (
  <div style={{
    position: "absolute", left: 90, right: 90, bottom: 64, textAlign: "center",
    pointerEvents: "none",
  }}>
    <span style={{
      fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 53, color: "#ffffff",
      lineHeight: 1.28, whiteSpace: "pre-line",
      textShadow: "-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 5px 14px rgba(0,0,0,0.85)",
    }}>
      {text}
    </span>
  </div>
);

// ---------- subtitle Short (Montserrat Bold, +-20% lebih kecil, 1 baris bila muat, +-81% tinggi) ----------
export const SubtitleLineShort: React.FC<{ text: string }> = ({ text }) => (
  <div style={{
    position: "absolute", left: 56, right: 56, top: "81%",
    transform: "translateY(-50%)", textAlign: "center", pointerEvents: "none",
  }}>
    <span style={{
      fontFamily: FONT_FAMILY, fontWeight: 700, fontSize: 45, color: "#ffffff",
      lineHeight: 1.25, whiteSpace: "pre-line",
      textShadow: "-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 5px 14px rgba(0,0,0,0.85)",
    }}>
      {text}
    </span>
  </div>
);

// ---------- watermark channel ----------
export const Watermark: React.FC = () => (
  <div style={{
    position: "absolute", top: 34, right: 40, opacity: 0.55, pointerEvents: "none",
    fontFamily: FONT_FAMILY, fontWeight: 700, fontSize: 30, color: "#ffffff",
    textShadow: "0 2px 8px rgba(0,0,0,0.7)",
  }}>
    🌍 Bumi &amp; Geografi
  </div>
);

// ================= TEMPLATE SVG (ruang desain 1920x1080) =================

const Panel: React.FC<{ accent: string; children: React.ReactNode }> = ({ accent, children }) => (
  <>
    <rect x={200} y={150} width={1520} height={790} rx={28} fill="#0d2036" fillOpacity={0.88} stroke={accent} strokeOpacity={0.55} strokeWidth={2.5} />
    {children}
  </>
);

const MapScene: React.FC<{ cfg: SegCfg; p: number; frame: number }> = ({ cfg, p, frame }) => {
  const v = cfg.variant ?? "";
  const pin = v === "cold" ? { x: 1180, y: 330 } : v === "equator" ? { x: 740, y: 545 }
    : v === "north" ? { x: 660, y: 310 } : { x: 600, y: 720 };
  const z = lerp(1, 1.45, easeOut((p - 0.05) / 0.4));
  const pinDrop = easeOut((p - 0.35) / 0.15);
  const pulse = (frame % 45) / 45;
  const blobs: Array<[number, number, number, number]> = [
    [520, 330, 210, 120], [880, 300, 260, 140], [1330, 360, 240, 150],
    [700, 620, 200, 130], [1120, 660, 280, 140], [1450, 640, 170, 110],
  ];
  return (
    <Panel accent={cfg.accent}>
      <g transform={`translate(${pin.x} ${pin.y}) scale(${z}) translate(${-pin.x} ${-pin.y})`}>
        {blobs.map(([x, y, rx, ry], i) => (
          <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#16405e" stroke="#2b6ea3" strokeWidth={2} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <line key={`g${i}`} x1={240 + i * 360} y1={170} x2={240 + i * 360} y2={920} stroke="#ffffff" strokeOpacity={0.05} />
        ))}
        {v === "equator" && (
          <>
            <line x1={220} y1={545} x2={1700} y2={545} stroke="#fbbf24" strokeWidth={5} strokeDasharray="18 12" opacity={0.95} />
            <text x={1450} y={520} fill="#fbbf24" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={34}>KHATULISTIWA</text>
            <line x1={740} y1={545} x2={1010} y2={430} stroke="#ffffff" strokeWidth={3} strokeDasharray="8 8" opacity={0.8} />
            <circle cx={1010} cy={430} r={10} fill="#ffffff" />
            <text x={1030} y={420} fill="#ffffff" fontFamily={FONT_FAMILY} fontWeight={700} fontSize={28}>Tugu Mitad del Mundo</text>
          </>
        )}
        {v === "north" && [0, 1, 2].map((i) => (
          <path key={i} d={`M 260 ${250 + i * 56} Q 700 ${180 + i * 56 + Math.sin(frame * 0.03 + i) * 22} 1160 ${250 + i * 56} T 1660 ${240 + i * 56}`}
            fill="none" stroke={i === 1 ? "#4ade80" : "#2dd4bf"} strokeWidth={16 - i * 3} strokeLinecap="round"
            opacity={0.28 + 0.14 * Math.sin(frame * 0.05 + i * 2)} />
        ))}
        {v === "south" && (
          <>
            <path d={`M ${pin.x} ${pin.y} Q 900 830 1240 905`} fill="none" stroke="#ffffff" strokeWidth={4}
              strokeDasharray="14 12" strokeDashoffset={-frame * 1.6} opacity={0.9} />
            <path d="M 1010 905 Q 1240 855 1470 905 L 1470 940 L 1010 940 Z" fill="#e8f4ff" opacity={0.9} />
            <text x={1150} y={848} fill="#dff2ff" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={30}>ANTARTIKA ±1.000 KM</text>
          </>
        )}
        {v === "cold" && Array.from({ length: 26 }, (_, i) => (
          <circle key={i} cx={260 + rnd(i * 5) * 1400} cy={170 + ((rnd(i * 9) * 700 + frame * (1.4 + rnd(i))) % 720)}
            r={3.4} fill="#ffffff" opacity={0.75} />
        ))}
      </g>
      {pinDrop > 0 && (
        <g transform={`translate(${pin.x} ${pin.y - (1 - pinDrop) * 90})`}>
          <circle r={26 + pulse * 46} fill="none" stroke={cfg.accent} strokeWidth={4} opacity={0.75 * (1 - pulse)} />
          <path d="M 0 6 C -30 -34 -26 -66 0 -66 C 26 -66 30 -34 0 6 Z" fill={cfg.accent} stroke="#ffffff" strokeWidth={3} />
          <circle cy={-38} r={11} fill="#08202e" />
        </g>
      )}
      {pinDrop > 0.6 && (
        <g transform={`translate(${pin.x + 44} ${pin.y - 108})`}>
          <rect width={cfg.city.length * 25 + 44} height={58} rx={12} fill="#04141f" fillOpacity={0.88} stroke={cfg.accent} strokeWidth={2} />
          <text x={22} y={40} fill="#ffffff" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={31}>{cfg.city.toUpperCase()}</text>
        </g>
      )}
    </Panel>
  );
};

const CrossSection: React.FC<{ cfg: SegCfg; p: number; frame: number }> = ({ cfg, p, frame }) => {
  const v = cfg.variant ?? "";
  const strata = v === "cave" || v === "layers"
    ? ["#7a5a38", "#6d4f2e", "#604526", "#543b1e"]
    : ["#a8c8ec", "#8fb8e8", "#6ea3dd", "#4f8bd0"];
  const layers = [0, 1, 2, 3].map((i) => (
    <rect key={i} x={200} y={478 + i * 116} width={1520} height={112}
      fill={v === "opal" ? ["#8a5a2b", "#77491f", "#653d1a", "#54320f"][i]
        : strata[i]} opacity={0.9} />
  ));
  const skyline = (fill: string, n: number, hBase: number) =>
    Array.from({ length: n }, (_, i) => {
      const w = 1180 / n;
      const h = hBase * (0.7 + rnd(i * 13 + 4) * 0.6);
      return <rect key={i} x={370 + i * w} y={470 - h} width={w - 16} height={h} fill={fill} opacity={0.92} />;
    });
  return (
    <Panel accent={cfg.accent}>
      {v !== "opal" && v !== "piles" ? layers : null}
      {v === "permafrost" && (
        <>
          {skyline("#dcecfb", 9, 120)}
          {Array.from({ length: 30 }, (_, i) => (
            <circle key={i} cx={240 + rnd(i * 3) * 1440} cy={170 + ((rnd(i * 7) * 300 + frame * (1.2 + rnd(i * 2))) % 290)}
              r={3.2} fill="#ffffff" opacity={0.85} />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M ${380 + i * 260} 500 l 40 90 l -24 70 l 44 110`} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.55} />
          ))}
          <text x={240} y={845} fill="#eaf5ff" fontFamily={FONT_FAMILY} fontWeight={700} fontSize={30} stroke="#04141f" strokeWidth={5} paintOrder="stroke">PERMAFROST — TANAH BEKU PERMANEN</text>
        </>
      )}
      {v === "piles" && (
        <>
          {skyline("#e8b4a0", 9, 210)}
          <rect x={200} y={470} width={1520} height={470} fill="#0e4d64" opacity={0.92} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M 200 ${540 + i * 130} Q 560 ${515 + i * 130} 920 ${540 + i * 130} T 1720 ${540 + i * 130}`}
              fill="none" stroke="#2dd4bf" strokeWidth={3} opacity={0.35} />
          ))}
          {Array.from({ length: 22 }, (_, i) => (
            <rect key={i} x={300 + i * 62} y={520} width={26} height={390} rx={10} fill="#7c4a21"
              opacity={interpolate(p, [i * 0.012, i * 0.012 + 0.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
          ))}
          <rect x={270} y={492} width={1380} height={26} fill="#9a6a35" />
          <text x={240} y={845} fill="#d9fbff" fontFamily={FONT_FAMILY} fontWeight={700} fontSize={30} stroke="#04141f" strokeWidth={5} paintOrder="stroke">TIANG KAYU DI BAWAH AIR — TIDAK MEMBUSUK</text>
        </>
      )}
      {v === "cave" && (
        <>
          <path d="M 260 470 Q 960 90 1660 470 Z" fill="#8a6a45" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const on = p > 0.12 + (r * 4 + c) * 0.045;
              return (
                <path key={`${r}-${c}`}
                  d={`M ${620 + c * 190} ${300 + r * 130} h 110 v 74 h -110 Z`}
                  fill={on ? "#ffd9a0" : "#5d4630"} stroke="#3d2c1c" strokeWidth={3} />
              );
            })
          )}
          <text x={240} y={845} fill="#ffe9c4" fontFamily={FONT_FAMILY} fontWeight={700} fontSize={30} stroke="#04141f" strokeWidth={5} paintOrder="stroke">SASSI — RUMAH GUA DARI ZAMAN PRASEJARAH</text>
        </>
      )}
      {v === "layers" && (
        <>
          {skyline("#caa27a", 8, 90)}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} opacity={interpolate(p, [i * 0.09, i * 0.09 + 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
              <rect x={330} y={500 + i * 66} width={1260} height={48} rx={24} fill="#5d4630" stroke="#8a6a45" strokeWidth={2.5} />
              {[0, 1, 2, 3, 4].map((d) => (
                <circle key={d} cx={480 + d * 240 + Math.sin(frame * 0.02 + i + d) * 16} cy={524 + i * 66} r={9} fill="#ffd9a0" />
              ))}
              <text x={1620} y={534 + i * 66} fill="#ffd9a0" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={26} textAnchor="end">-{i + 1}</text>
            </g>
          ))}
          <rect x={905} y={492} width={30} height={392} fill="#3d2c1c" />
        </>
      )}
      {v === "grave" && (
        <>
          <rect x={200} y={428} width={1520} height={46} fill="#f4f9ff" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(${560 + i * 210} 356)`} opacity={interpolate(p, [i * 0.08, i * 0.08 + 0.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
              <rect x={-7} width={14} height={74} fill="#e8eef5" />
              <rect x={-24} y={18} width={48} height={13} fill="#e8eef5" />
            </g>
          ))}
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${620 + i * 300} ${600 + (i % 2) * 130})`}>
              <rect width={190} height={64} rx={14} fill="#7a4a21" stroke="#d9c9a8" strokeWidth={3} />
              <rect x={14} y={-16} width={162} height={18} rx={8} fill="#96622c" />
            </g>
          ))}
          {Array.from({ length: 26 }, (_, i) => (
            <circle key={i} cx={240 + rnd(i * 3) * 1440} cy={170 + ((rnd(i * 7) * 260 + frame * (1.1 + rnd(i * 2))) % 250)}
              r={3.2} fill="#ffffff" opacity={0.85} />
          ))}
          <text x={240} y={845} fill="#eaf5ff" fontFamily={FONT_FAMILY} fontWeight={700} fontSize={30} stroke="#04141f" strokeWidth={5} paintOrder="stroke">JENAZAH TIDAK MEMBUSUK DI PERMAFROST</text>
        </>
      )}
      {v === "opal" && (
        <>
          <circle cx={1560} cy={250} r={62} fill="#ffb020" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${420 + i * 420} 448 q 30 -26 60 0 t 60 0`} fill="none" stroke="#ffb020" strokeWidth={5}
              opacity={0.5 + 0.3 * Math.sin(frame * 0.09 + i * 2)} />
          ))}
          <rect x={200} y={470} width={1520} height={470} fill="#8a5a2b" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M 200 ${590 + i * 120} Q 700 ${560 + i * 120} 1200 ${590 + i * 120} T 1720 ${590 + i * 120}`}
              fill="none" stroke="#54320f" strokeWidth={6} opacity={0.6} />
          ))}
          {[0, 1].map((r) => (
            <g key={r} transform={`translate(${560 + r * 520} ${600 + r * 130})`}>
              <rect width={300} height={110} rx={16} fill="#ffd9a0" stroke="#54320f" strokeWidth={4} />
              <rect x={128} y={-58} width={44} height={58} fill="#54320f" />
            </g>
          ))}
          {Array.from({ length: 16 }, (_, i) => (
            <circle key={i} cx={300 + rnd(i * 11) * 1300} cy={520 + rnd(i * 17) * 380} r={7 + rnd(i) * 6}
              fill={["#7dd3fc", "#f472b6", "#4ade80", "#facc15"][i % 4]}
              opacity={0.55 + 0.4 * Math.sin(frame * 0.07 + i * 1.9)} />
          ))}
          <text x={240} y={845} fill="#ffe9c4" fontFamily={FONT_FAMILY} fontWeight={700} fontSize={30} stroke="#04141f" strokeWidth={5} paintOrder="stroke">RUMAH BAWAH TANAH + OPAL PUTIH</text>
        </>
      )}
    </Panel>
  );
};

const SunCycle: React.FC<{ cfg: SegCfg; p: number; frame: number }> = ({ cfg, p, frame }) => {
  const night = cfg.variant === "night65";
  const darkMix = night ? 1 : clamp01((p - 0.52) / 0.2);
  const ang = frame * 0.02;
  const sunX = 960 + Math.cos(ang) * 300;
  const sunY = 520 - Math.abs(Math.sin(ang)) * 190;
  return (
    <Panel accent={cfg.accent}>
      <rect x={220} y={170} width={1480} height={750} rx={20} fill={night ? "#0a1430" : "#274b73"} />
      <rect x={220} y={170} width={1480} height={750} rx={20} fill="#050914" opacity={darkMix * 0.82} />
      {Array.from({ length: 46 }, (_, i) => (
        <circle key={i} cx={260 + rnd(i * 3) * 1400} cy={200 + rnd(i * 5) * 330} r={2.4}
          fill="#ffffff" opacity={darkMix * (0.35 + 0.6 * Math.abs(Math.sin(frame * 0.06 + i)))} />
      ))}
      {!night && darkMix < 0.9 && (
        <>
          <circle cx={sunX} cy={sunY} r={46} fill="#ffd34d" opacity={1 - darkMix} />
          <circle cx={sunX} cy={sunY} r={70} fill="none" stroke="#ffd34d" strokeWidth={3} strokeDasharray="10 14"
            opacity={0.6 * (1 - darkMix)} transform={`rotate(${frame * 0.8} ${sunX} ${sunY})`} />
          <text x={960} y={842} fill="#ffe9a8" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={32} textAnchor="middle" opacity={1 - darkMix}>
            MATAHARI TENGAH MALAM — TIDAK PERNAH TERBENAM
          </text>
        </>
      )}
      {darkMix > 0.25 && (
        <>
          <circle cx={1420} cy={300} r={44} fill="#e8eef5" opacity={darkMix} />
          <circle cx={1398} cy={288} r={38} fill="#0a1430" opacity={darkMix * 0.92} />
          <text x={960} y={842} fill="#cdd9ff" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={32} textAnchor="middle" opacity={darkMix}>
            {night ? "MALAM POLAR — MATAHARI TIDAK TERBIT SAMA SEKALI" : "MALAM POLAR — MATAHARI TIDAK TERBIT"}
          </text>
        </>
      )}
      <path d="M 220 780 Q 700 720 1100 770 T 1700 760 L 1700 920 L 220 920 Z" fill="#dcecfb" opacity={0.9} />
      <ellipse cx={700} cy={838} rx={330} ry={26} fill="#ffb020" opacity={night ? 0.35 : 0.12} />
    </Panel>
  );
};

const RainGauge: React.FC<{ cfg: SegCfg; p: number; frame: number }> = ({ cfg, p, frame }) => (
  <Panel accent={cfg.accent}>
    <circle cx={520} cy={330} r={86} fill="#ffb020" />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2 + frame * 0.004;
      return <line key={i} x1={520 + Math.cos(a) * 108} y1={330 + Math.sin(a) * 108}
        x2={520 + Math.cos(a) * 148} y2={330 + Math.sin(a) * 148} stroke="#ffb020" strokeWidth={7} strokeLinecap="round" />;
    })}
    <g opacity={0.9}>
      <ellipse cx={1120} cy={300} rx={150} ry={46} fill="#cbd5e1" />
      <ellipse cx={1230} cy={278} rx={110} ry={40} fill="#e2e8f0" />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={1060 + i * 110} y1={360 + ((frame * 2.2 + i * 130) % 120)} x2={1052 + i * 110} y2={386 + ((frame * 2.2 + i * 130) % 120)}
          stroke="#38bdf8" strokeWidth={6} strokeLinecap="round" opacity={0.35} />
      ))}
      <text x={1150} y={520} fill="#cbd5e1" fontFamily={FONT_FAMILY} fontWeight={700} fontSize={30} textAnchor="middle">HUJAN? HAMPIR TIDAK PERNAH</text>
    </g>
    <g>
      <rect x={1520} y={230} width={96} height={560} rx={16} fill="#12283d" stroke={cfg.accent} strokeWidth={3} />
      <rect x={1520} y={230 + 560 * (1 - 0.04 * easeOut(p * 1.4))} width={96} height={560 * 0.04 * easeOut(p * 1.4) + 8} fill={cfg.accent} />
      <line x1={1496} y1={782} x2={1640} y2={782} stroke="#ffffff" strokeWidth={4} />
      <text x={1568} y={848} fill="#ffffff" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={30} textAnchor="middle">±1 MM</text>
      <text x={1568} y={200} fill={cfg.accent} fontFamily={FONT_FAMILY} fontWeight={800} fontSize={27} textAnchor="middle">HUJAN / TAHUN</text>
    </g>
    <path d="M 220 900 Q 620 800 1000 880 T 1700 860 L 1700 940 L 220 940 Z" fill="#d9a45b" />
    <path d="M 220 920 Q 700 850 1200 905 T 1700 900 L 1700 940 L 220 940 Z" fill="#bd8438" />
  </Panel>
);

const HousesRow: React.FC<{ cfg: SegCfg; p: number }> = ({ cfg, p }) => {
  const v = cfg.variant ?? "";
  const palettes: Record<string, string[]> = {
    desert: ["#e8d3a2", "#dcc48f", "#e8d3a2", "#d3b878", "#e8d3a2"],
    blue: ["#2563eb", "#3b82f6", "#1d4ed8", "#60a5fa", "#2563eb"],
    wall: ["#f1e6d2", "#e9dcc3", "#f1e6d2", "#e9dcc3", "#f1e6d2"],
  };
  const fills = palettes[v] ?? palettes.desert;
  return (
    <Panel accent={cfg.accent}>
      {v === "desert" && <circle cx={1560} cy={260} r={58} fill="#ffb020" />}
      {[0, 1, 2, 3, 4].map((i) => {
        const w = 236;
        const x = 300 + i * (w + 34);
        const baseY = v === "blue" ? 700 + i * 26 : 800;
        const h = 240 + rnd(i * 7) * 90;
        const on = p > 0.1 + i * 0.1;
        return (
          <g key={i} opacity={on ? 1 : 0.25}>
            <rect x={x} y={baseY - h} width={w} height={h} fill={fills[i]} stroke="#00000033" strokeWidth={2} />
            {v === "desert" && <rect x={x - 8} y={baseY - h - 16} width={w + 16} height={18} fill="#b8934a" />}
            {v === "desert" && i === 2 && <path d={`M ${x + 40} ${baseY - h - 16} a 78 58 0 0 1 156 0 Z`} fill="#dcc48f" />}
            {v === "wall" && (
              <>
                <path d={`M ${x - 10} ${baseY - h} L ${x + w / 2} ${baseY - h - 74} L ${x + w + 10} ${baseY - h} Z`} fill="#8a4a2b" />
                <line x1={x + 14} y1={baseY - h + 30} x2={x + w - 14} y2={baseY - 30} stroke="#8a6a45" strokeWidth={7} />
                <line x1={x + w - 14} y1={baseY - h + 30} x2={x + 14} y2={baseY - 30} stroke="#8a6a45" strokeWidth={7} />
              </>
            )}
            {[0, 1].map((r) => [0, 1, 2].map((c) => (
              <rect key={`${r}-${c}`} x={x + 34 + c * 66} y={baseY - h + 42 + r * 74} width={38} height={48}
                fill={on ? "#ffd34d" : "#5b4a2f"} opacity={0.95} />
            )))}
          </g>
        );
      })}
      {v === "wall" && (
        <g>
          <rect x={240} y={800} width={1440} height={92} fill="#6b7280" />
          {Array.from({ length: 18 }, (_, i) => (
            <rect key={i} x={252 + i * 80} y={776} width={52} height={26} fill="#6b7280" />
          ))}
          <rect x={300} y={690} width={92} height={202} fill="#57534e" />
          <rect x={1530} y={690} width={92} height={202} fill="#57534e" />
          <text x={960} y={856} fill="#ffffff" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={29} textAnchor="middle">TEMBOK KOTA ABAD PERTENGAHAN — MASIH UTUH</text>
        </g>
      )}
      <rect x={200} y={918} width={1520} height={22} fill="#000000" opacity={0.25} />
    </Panel>
  );
};

const LakeHills: React.FC<{ cfg: SegCfg; p: number; frame: number }> = ({ cfg, p, frame }) => (
  <Panel accent={cfg.accent}>
    <path d="M 220 640 L 560 260 L 820 520 L 1080 300 L 1420 600 L 1700 380 L 1700 660 L 220 660 Z" fill="#1d4d3a" />
    <path d="M 220 680 L 480 420 L 760 620 L 1120 430 L 1460 640 L 1700 500 L 1700 700 L 220 700 Z" fill="#276a4e" />
    <path d="M 520 292 L 560 260 L 606 296 L 578 306 L 560 288 L 540 306 Z" fill="#ffffff" />
    <path d="M 1036 332 L 1080 300 L 1128 336 L 1096 344 L 1078 324 L 1058 344 Z" fill="#ffffff" />
    <line x1={820} y1={520} x2={1180} y2={330} stroke="#facc15" strokeWidth={4} strokeDasharray="12 10" opacity={0.9} />
    <circle cx={820 + (1180 - 820) * ((frame % 240) / 240)} cy={520 + (330 - 520) * ((frame % 240) / 240)} r={11} fill="#facc15" />
    <text x={1210} y={330} fill="#facc15" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={28}>TAMBANG GARAM PRASEJARAH</text>
    <rect x={220} y={700} width={1480} height={220} fill="#0f5e6b" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <line key={i} x1={300 + rnd(i * 9) * 1200} y1={740 + i * 30} x2={380 + rnd(i * 9) * 1200} y2={740 + i * 30}
        stroke="#7dd3fc" strokeWidth={4} opacity={0.3 + 0.3 * Math.sin(frame * 0.05 + i * 2)} />
    ))}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <g key={i} transform={`translate(${330 + i * 190} 648)`} opacity={interpolate(p, [i * 0.06, i * 0.06 + 0.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        <rect width={86} height={52} fill="#f1e6d2" />
        <path d="M -6 0 L 43 -30 L 92 0 Z" fill="#8a4a2b" />
      </g>
    ))}
  </Panel>
);

const Caldera: React.FC<{ cfg: SegCfg; p: number; frame: number }> = ({ cfg, p, frame }) => (
  <Panel accent={cfg.accent}>
    <circle cx={1560} cy={260} r={56} fill="#ffb020" opacity={0.95} />
    <ellipse cx={960} cy={640} rx={640} ry={250} fill="#0e5a74" />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M ${420 + i * 60} ${560 + i * 70} Q 960 ${500 + i * 70} 1500 ${560 + i * 70}`}
        fill="none" stroke="#7dd3fc" strokeWidth={3} opacity={0.3 + 0.25 * Math.sin(frame * 0.04 + i * 2)} />
    ))}
    <path d="M 300 560 Q 960 210 1620 560 L 1620 640 Q 960 330 300 640 Z" fill="#7a4a35" />
    <path d="M 300 560 Q 960 210 1620 560 L 1620 596 Q 960 268 300 596 Z" fill="#96604a" />
    {Array.from({ length: 22 }, (_, i) => {
      const t = i / 21;
      const x = 340 + t * 1240;
      const y = 545 - Math.sin(t * Math.PI) * 300 + 26;
      const on = p > 0.08 + i * 0.02;
      return (
        <g key={i} opacity={on ? 1 : 0}>
          <rect x={x} y={y} width={34} height={24} fill="#ffffff" />
          {i % 4 === 0 && <path d={`M ${x} ${y} a 17 13 0 0 1 34 0 Z`} fill="#2563eb" />}
        </g>
      );
    })}
    <text x={960} y={845} fill="#ffe4ef" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={30} textAnchor="middle" stroke="#04141f" strokeWidth={5} paintOrder="stroke">
      KOTA DI BIBIR KALDERA GUNUNG BERAPI AKTIF
    </text>
  </Panel>
);

const CliffCarve: React.FC<{ cfg: SegCfg; p: number }> = ({ cfg, p }) => {
  const reveal = easeOut((p - 0.14) / 0.3);
  return (
    <Panel accent={cfg.accent}>
      <rect x={330} y={160} width={1260} height={770} fill="#b57a48" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M 330 ${270 + i * 120} Q 900 ${240 + i * 120} 1590 ${270 + i * 120}`}
          fill="none" stroke="#8a5a2b" strokeWidth={7} opacity={0.5} />
      ))}
      <g opacity={reveal} transform={`translate(960 560) scale(${0.92 + reveal * 0.08}) translate(-960 -560)`}>
        <path d="M 760 300 L 960 190 L 1160 300 Z" fill="#8a4a2b" />
        <circle cx={960} cy={252} r={24} fill="#d9a05f" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={786 + i * 62} y={330} width={34} height={300} fill="#d9a05f" stroke="#8a4a2b" strokeWidth={3} />
        ))}
        <rect x={760} y={300} width={400} height={26} fill="#8a4a2b" />
        <rect x={760} y={630} width={400} height={22} fill="#8a4a2b" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={786 + i * 62} y={676} width={34} height={170} fill="#d9a05f" stroke="#8a4a2b" strokeWidth={3} />
        ))}
        <rect x={922} y={690} width={76} height={156} fill="#3d2412" />
        <rect x={760} y={846} width={400} height={20} fill="#8a4a2b" />
      </g>
      <text x={960} y={845} fill="#ffe9d2" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={29} textAnchor="middle">
        AL-KHAZNEH — DIPAHAT LANGSUNG DI TEBING BATU PASIR
      </text>
    </Panel>
  );
};

const AltitudeChart: React.FC<{ cfg: SegCfg; p: number; frame: number }> = ({ cfg, p, frame }) => {
  const t = easeOut(p * 1.15);
  const mx = lerp(280, 1230, t);
  const my = mx < 760 ? lerp(880, 560, (mx - 280) / 480) : lerp(560, 305, (mx - 760) / 470);
  return (
    <Panel accent={cfg.accent}>
      <line x1={240} y1={880} x2={1680} y2={880} stroke="#ffffff" strokeWidth={3} strokeDasharray="12 10" opacity={0.65} />
      <text x={250} y={852} fill="#ffffff" fontFamily={FONT_FAMILY} fontWeight={700} fontSize={27}>0 M — PERMUKAAN LAUT</text>
      <path d="M 240 880 L 700 580 L 1080 640 L 1300 300 L 1560 560 L 1700 500 L 1700 880 Z" fill="#2b5d46" />
      <path d="M 1230 352 L 1300 300 L 1372 354 L 1336 366 L 1300 336 L 1266 366 Z" fill="#ffffff" />
      {[0, 1].map((i) => (
        <g key={i} opacity={0.85} transform={`translate(${Math.sin(frame * 0.01 + i * 3) * 30} 0)`}>
          <ellipse cx={620 + i * 480} cy={452} rx={190} ry={44} fill="#e8f4ff" opacity={0.75} />
          <ellipse cx={700 + i * 480} cy={428} rx={130} ry={38} fill="#ffffff" opacity={0.8} />
        </g>
      ))}
      <circle cx={mx} cy={my} r={17} fill={cfg.accent} stroke="#ffffff" strokeWidth={4} />
      <line x1={mx} y1={my} x2={1620} y2={my} stroke={cfg.accent} strokeWidth={3} strokeDasharray="10 8" />
      <g transform={`translate(${mx + 26} ${my - 92})`}>
        <rect width={300} height={62} rx={12} fill="#04141f" fillOpacity={0.9} stroke={cfg.accent} strokeWidth={2} />
        <text x={20} y={41} fill="#ffffff" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={29}>{cfg.city.toUpperCase()}</text>
      </g>
      <text x={960} y={230} fill="#dff2ff" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={31} textAnchor="middle" opacity={0.9}>
        NAIK TERUS… SAMPAI DI ATAS AWAN
      </text>
    </Panel>
  );
};

const StoneBlocks: React.FC<{ cfg: SegCfg; p: number }> = ({ cfg, p }) => (
  <Panel accent={cfg.accent}>
    <circle cx={960} cy={268} r={64} fill="#facc15" opacity={interpolate(p, [0.3, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <line key={i} x1={960 + Math.cos(a) * 84} y1={268 + Math.sin(a) * 84}
        x2={960 + Math.cos(a) * 112} y2={268 + Math.sin(a) * 112} stroke="#facc15" strokeWidth={6} strokeLinecap="round"
        opacity={interpolate(p, [0.3, 0.5], [0, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />;
    })}
    {[0, 1, 2, 3, 4].map((r) =>
      [0, 1, 2, 3, 4, 5, 6, 7].map((c) => {
        const idx = r * 8 + c;
        const on = easeOut((p - idx * 0.012) / 0.08);
        const w = 168 + rnd(idx * 3) * 36;
        return (
          <rect key={idx} x={300 + c * 178 + (r % 2) * 40} y={470 + r * 88} width={w} height={76} rx={10}
            fill={["#c9b18a", "#bfa87e", "#d3bd94"][idx % 3]} stroke="#7a6440" strokeWidth={3}
            opacity={on} transform={`translate(0 ${(1 - on) * 26})`} />
        );
      })
    )}
    <rect x={200} y={916} width={1520} height={24} fill="#3f6212" />
  </Panel>
);

const TowerWindows: React.FC<{ cfg: SegCfg; p: number }> = ({ cfg, p }) => {
  const litCount = Math.floor(clamp01((p - 0.1) / 0.6) * 72);
  const labels: Array<[string, number, number, number]> = [
    ["SEKOLAH", 300, 300, 0.35], ["KANTOR POS", 300, 470, 0.45], ["GEREJA", 300, 640, 0.55],
    ["KANTOR POLISI", 1330, 300, 0.4], ["TOKO & KAFE", 1330, 470, 0.5], ["RUMAH WARGA", 1330, 640, 0.6],
  ];
  return (
    <Panel accent={cfg.accent}>
      <rect x={770} y={170} width={380} height={740} fill="#334155" stroke="#94a3b8" strokeWidth={3} />
      <rect x={750} y={140} width={420} height={34} fill="#1e293b" />
      {[0, 1, 2, 3, 4, 5].map((c) =>
        Array.from({ length: 12 }, (_, r) => {
          const idx = r * 6 + c;
          return <rect key={idx} x={800 + c * 56} y={204 + r * 56} width={36} height={40}
            fill={idx < litCount ? "#ffd34d" : "#16222e"} stroke="#0b1520" strokeWidth={2} />;
        })
      )}
      {labels.map(([txt, x, y, th], i) => (
        <g key={i} opacity={interpolate(p, [th, th + 0.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
          <line x1={x < 900 ? x + txt.length * 19 + 26 : x - 10} y1={y + 20} x2={x < 900 ? 762 : 1158} y2={y + 20}
            stroke={cfg.accent} strokeWidth={3} strokeDasharray="7 7" />
          <rect x={x} y={y} width={txt.length * 19 + 26} height={44} rx={10} fill="#04141f" fillOpacity={0.9} stroke={cfg.accent} strokeWidth={2} />
          <text x={x + 13} y={y + 31} fill="#ffffff" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={25}>{txt}</text>
        </g>
      ))}
    </Panel>
  );
};

const PopCounter: React.FC<{ cfg: SegCfg; p: number; frame: number }> = ({ cfg, p, frame }) => {
  const pulse = (frame % 50) / 50;
  return (
    <Panel accent={cfg.accent}>
      {[[520, 330, 210, 120], [880, 300, 260, 140], [1330, 360, 240, 150], [700, 620, 200, 130], [1120, 660, 280, 140]].map(([x, y, rx, ry], i) => (
        <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#16405e" stroke="#2b6ea3" strokeWidth={2} />
      ))}
      {Array.from({ length: 60 }, (_, i) => {
        const x = 300 + rnd(i * 3 + 8) * 1320;
        const y = 220 + rnd(i * 5 + 2) * 640;
        const gone = p > 0.15 + (i / 60) * 0.55;
        return <circle key={i} cx={x} cy={y} r={9} fill="#ffd34d" opacity={gone ? 0.06 : 0.95} />;
      })}
      <circle cx={960} cy={545} r={30 + pulse * 60} fill="none" stroke={cfg.accent} strokeWidth={5} opacity={0.8 * (1 - pulse)} />
      <circle cx={960} cy={545} r={24} fill={cfg.accent} stroke="#ffffff" strokeWidth={4} />
      <text x={960} y={700} fill="#ffffff" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={36} textAnchor="middle">
        ELSIE EILER — SATU-SATUNYA PENDUDUK
      </text>
      <text x={960} y={752} fill="#cdeffd" fontFamily={FONT_FAMILY} fontWeight={600} fontSize={28} textAnchor="middle">
        ia wali kotanya, ia juga pemilik satu-satunya bar
      </text>
    </Panel>
  );
};

const CanalScene: React.FC<{ cfg: SegCfg; p: number; frame: number }> = ({ cfg, p, frame }) => {
  const roadOp = interpolate(p, [0.06, 0.4], [0.85, 0.05], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const boat = (off: number, y: number, dir: number) => {
    const t = ((frame * 0.0035 + off) % 1) * dir;
    const x = dir > 0 ? lerp(300, 1620, t) : lerp(1620, 300, t);
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x={-34} y={-13} width={68} height={26} rx={13} fill="#f8fafc" stroke="#334155" strokeWidth={3} />
        <rect x={-12} y={-24} width={26} height={14} rx={4} fill="#b45309" />
      </g>
    );
  };
  return (
    <Panel accent={cfg.accent}>
      <rect x={220} y={170} width={1480} height={750} rx={20} fill="#14532d" opacity={0.55} />
      <path d="M 240 300 L 900 420 L 1680 340" stroke="#9ca3af" strokeWidth={30} opacity={roadOp} />
      <path d="M 500 920 L 900 500 L 1240 170" stroke="#9ca3af" strokeWidth={30} opacity={roadOp} />
      {roadOp > 0.1 && (
        <text x={960} y={215} fill="#e5e7eb" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={30} textAnchor="middle" opacity={roadOp}>
          JALAN RAYA? TIDAK ADA.
        </text>
      )}
      <path d="M 240 700 Q 700 560 1000 660 T 1700 620" fill="none" stroke="#38bdf8" strokeWidth={34} strokeLinecap="round" opacity={0.9} />
      <path d="M 420 170 Q 760 480 700 920" fill="none" stroke="#38bdf8" strokeWidth={28} strokeLinecap="round" opacity={0.85} />
      <path d="M 1150 170 Q 1080 520 1330 920" fill="none" stroke="#38bdf8" strokeWidth={28} strokeLinecap="round" opacity={0.85} />
      {boat(0, 668, 1)}
      {boat(0.45, 640, -1)}
      {Array.from({ length: 14 }, (_, i) => (
        <g key={i} transform={`translate(${300 + rnd(i * 7) * 1300} ${230 + rnd(i * 13) * 620})`}>
          <rect width={44} height={32} fill="#f1e6d2" />
          <path d="M -4 0 L 22 -20 L 48 0 Z" fill="#b45309" />
        </g>
      ))}
      <text x={960} y={845} fill="#d9fbff" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={30} textAnchor="middle">
        PERAHU = MOBIL, KANAL = JALAN RAYA
      </text>
    </Panel>
  );
};

// ================= dispatcher =================

export const Scene: React.FC<{ cfg: SegCfg; durationInFrames: number; vertical?: boolean }> = ({ cfg, durationInFrames, vertical }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const p = clamp01(frame / Math.max(1, durationInFrames));
  const k = W / 1920;
  const panelH = (W * 1080) / 1920;
  const panelTop = vertical ? (H - panelH) / 2 - 180 : 0;
  return (
    <AbsoluteFill>
      <GeoField accent={cfg.accent} />
      <div style={{ position: "absolute", left: 0, top: panelTop, width: W, height: panelH }}>
        <svg viewBox="0 0 1920 1080" width={W} height={panelH} style={{ position: "absolute", inset: 0 }}>
          {cfg.template === "map" && <MapScene cfg={cfg} p={p} frame={frame} />}
          {cfg.template === "cross" && <CrossSection cfg={cfg} p={p} frame={frame} />}
          {cfg.template === "sun" && <SunCycle cfg={cfg} p={p} frame={frame} />}
          {cfg.template === "rain" && <RainGauge cfg={cfg} p={p} frame={frame} />}
          {cfg.template === "houses" && <HousesRow cfg={cfg} p={p} />}
          {cfg.template === "lake" && <LakeHills cfg={cfg} p={p} frame={frame} />}
          {cfg.template === "caldera" && <Caldera cfg={cfg} p={p} frame={frame} />}
          {cfg.template === "cliff" && <CliffCarve cfg={cfg} p={p} />}
          {cfg.template === "altitude" && <AltitudeChart cfg={cfg} p={p} frame={frame} />}
          {cfg.template === "stones" && <StoneBlocks cfg={cfg} p={p} />}
          {cfg.template === "tower" && <TowerWindows cfg={cfg} p={p} />}
          {cfg.template === "pop" && <PopCounter cfg={cfg} p={p} frame={frame} />}
          {cfg.template === "canal" && <CanalScene cfg={cfg} p={p} frame={frame} />}
        </svg>
        <Headline cfg={cfg} k={k} />
        <BigOverlay cfg={cfg} dur={durationInFrames} k={k} vertical={!!vertical} />
        <PhotoCard cfg={cfg} k={k} vertical={!!vertical} />
      </div>
    </AbsoluteFill>
  );
};
