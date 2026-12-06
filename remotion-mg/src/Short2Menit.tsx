import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT } from "./fonts";
import {
  BredaPill,
  GlowEllipse,
  INDO,
  KisahBadge,
  NutmegInset,
  Pin,
  ScaleV,
  ShotA,
  ShotClosing,
  ShotManhattan,
  ShotPan,
  ShotRun,
  TitlePop,
  WorldMap,
  YearBadge,
  easeIO,
  easeO,
  project,
  type Cam,
} from "./ShortVideo";

// ---------------------------------------------------------------------------
// Production-standard Short (user standards 2026-12-06): 2 MINUTES long,
// ~90% motion graphics (animated satellite map in the v2 style), karaoke
// subtitles in the v3 presentation, channel watermark top-left, subtle.
// Kisah Sejarah seg-01..04 concatenated: Run/Manhattan hook, Sriwijaya,
// Yupa, Kutai. Narration: public/short/seg-0104.mp3 (127.52s).
// Total 3826 frames @30fps = 127.53s. Design canvas 1080x1920 (ScaleV),
// rendered 1440x2560. Registered as composition "ShortSeg01" (the id the
// GitHub workflow renders) and "Short2Menit"; the 28.8s v2/v3 test lives
// on as "ShortSeg01Mini" (ShortVideo.tsx).
// ---------------------------------------------------------------------------

export const TOTAL2_FRAMES = 3826;

const SEG_SPANS = [
  { from: 0, to: 864 }, // seg-01  28.81s
  { from: 864, to: 1932 }, // seg-02  35.60s
  { from: 1932, to: 2922 }, // seg-03  32.99s
  { from: 2922, to: 3826 }, // seg-04  30.13s
];

const SEG_TEXTS = [
  "Tahun seribu enam ratus enam puluh tujuh, Belanda menukar Manhattan dengan satu pulau kecil di Maluku bernama Run. Bukan salah dengar. Pulau yang sekarang jadi jantung kota New York, pusat keuangan dunia, pernah dianggap setara dengan pulau mungil penghasil pala di ujung timur Nusantara. Perjanjian Breda mencatatnya hitam di atas putih. Dan itu baru satu dari dua puluh tujuh kisah sejarah Indonesia yang jarang diceritakan di sekolah. Sisanya jauh lebih gila dari yang kamu kira.",
  "Enam ratus tahun. Selama itulah Sriwijaya menguasai perdagangan laut Asia Tenggara, dari abad ketujuh sampai abad ketiga belas. Kuncinya satu: Selat Malaka. Setiap kapal dari India menuju Tiongkok wajib lewat jalur sempit itu, dan Sriwijaya duduk persis di tengahnya, memungut upeti dari semua yang lewat. Pedagang Arab, India, dan Tiongkok berdatangan membawa sutra, keramik, dan emas. Kerajaan yang berpusat di Palembang ini bahkan jadi pusat belajar Buddha yang namanya sampai ke India. Kekuatan terbesar Nusantara ternyata bukan pasukan darat, tapi laut.",
  "Sejarah tertulis Indonesia dimulai bukan di Jawa, tapi di Kalimantan Timur. Di tepi Sungai Mahakam berdiri Yupa, tiang-tiang batu dari sekitar abad keempat, lebih dari seribu enam ratus tahun lalu. Batu-batu itu bertuliskan huruf Pallawa, mencatat upacara dan pemberian sang raja. Yupa adalah prasasti tertua di Indonesia. Artinya, saat banyak wilayah dunia belum mengenal tulisan, peradaban tulis sudah hidup subur di Nusantara. Bukti pertamanya justru terbuat dari batu, yang tidak bisa dibantah siapa pun.",
  "Yupa itu milik Kerajaan Kutai, yang dianggap sebagai kerajaan Hindu tertua di Indonesia. Kata kuncinya dianggap, karena buktinya memang tinggal prasasti dan cerita yang tersisa. Tapi satu hal pasti: di abad keempat, di hutan Kalimantan yang lebat, sudah ada raja yang menggelar upacara besar dan mencatatnya untuk anak cucu. Tradisi mencatat sejarah di negeri ini ternyata sudah berumur lebih dari satu setengah milenium. Dan Kutai hanyalah pembuka dari deretan kerajaan raksasa setelahnya.",
];

// --- Karaoke (v3 presentation, generalised over the 4 segments) -------------
interface Word {
  text: string;
  from: number;
  to: number;
}
const buildSegWords = (text: string, from: number, to: number): Word[] => {
  const raw = text.split(" ");
  const total = text.length;
  let acc = 0;
  return raw.map((w) => {
    const f = from + Math.floor((acc / total) * (to - from));
    acc += w.length + 1;
    const t = Math.min(to, from + Math.floor((acc / total) * (to - from)));
    return { text: w, from: f, to: t };
  });
};
const SEG_WORDS = SEG_TEXTS.map((t, i) =>
  buildSegWords(t, SEG_SPANS[i].from, SEG_SPANS[i].to)
);
const SEG_CHUNKS: Word[][][] = SEG_WORDS.map((words) => {
  const chunks: Word[][] = [];
  for (let i = 0; i < words.length; i += 5) chunks.push(words.slice(i, i + 5));
  return chunks;
});

const Karaoke2: React.FC = () => {
  const frame = useCurrentFrame();
  let segIdx = SEG_SPANS.findIndex((s) => frame >= s.from && frame < s.to);
  if (segIdx < 0) segIdx = SEG_SPANS.length - 1;
  const words = SEG_WORDS[segIdx];
  const activeIdx = words.findIndex((w) => frame >= w.from && frame < w.to);
  const idx = activeIdx >= 0 ? activeIdx : words.length - 1;
  const chunkIdx = Math.floor(idx / 5);
  const chunk = SEG_CHUNKS[segIdx][chunkIdx];
  const activeInChunk = idx - chunkIdx * 5;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1500,
        height: 148,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 54px",
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontSize: 38,
          lineHeight: 1.32,
          textAlign: "center",
          maxWidth: 980,
          whiteSpace: "nowrap",
        }}
      >
        {chunk.map((w, i) => {
          const isActive = i === activeInChunk;
          const spoken = i < activeInChunk;
          return (
            <span
              key={i}
              style={{
                fontWeight: isActive ? 800 : 600,
                color: isActive
                  ? "#FFFFFF"
                  : spoken
                    ? "#FFFFFF"
                    : "rgba(255,255,255,0.72)",
                background: isActive
                  ? "linear-gradient(90deg, #1E88E5, #00C853)"
                  : "transparent",
                borderRadius: 10,
                padding: isActive ? "0px 9px 2px" : "0px 0 2px",
                textShadow: isActive
                  ? "0 2px 8px rgba(0,0,0,0.55)"
                  : "0 2px 10px rgba(0,0,0,0.95), 0 0 26px rgba(0,0,0,0.7)",
              }}
            >
              {w.text}
              {i < chunk.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// --- Generic emphasis badge (YearBadge style: big line + pill) ---------------
const EmphasisBadge: React.FC<{
  big: string;
  pill: string;
  bigSize?: number;
  dur: number;
}> = ({ big, pill, bigSize = 92, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    fps,
    frame,
    config: { damping: 110, stiffness: 180 },
    durationInFrames: 20,
  });
  const opacity = interpolate(frame, [dur - 14, dur - 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        top: 148,
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        opacity,
        transform: `scale(${interpolate(pop, [0, 1], [0.6, 1])})`,
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: bigSize,
          lineHeight: 1.05,
          color: "#FFD400",
          WebkitTextStroke: "3px #000000",
          textShadow: "0 4px 0 rgba(0,0,0,0.9), 0 10px 30px rgba(0,0,0,0.8)",
          whiteSpace: "nowrap",
        }}
      >
        {big}
      </div>
      <div
        style={{
          marginTop: 14,
          backgroundColor: "rgba(6,10,16,0.85)",
          borderRadius: 999,
          padding: "9px 26px 11px",
        }}
      >
        <span
          style={{
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: 3,
            color: "#FFFFFF",
            whiteSpace: "nowrap",
          }}
        >
          {pill}
        </span>
      </div>
    </div>
  );
};

// --- Small map label (screen space) -------------------------------------------
const MapLabel: React.FC<{
  x: number;
  y: number;
  text: string;
  opacity: number;
  color?: string;
}> = ({ x, y, text, opacity, color = "#FFFFFF" }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: "translate(-50%, -50%)",
      backgroundColor: "rgba(6,10,16,0.82)",
      borderRadius: 999,
      padding: "7px 18px 9px",
      opacity,
      whiteSpace: "nowrap",
    }}
  >
    <span
      style={{
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 25,
        color,
      }}
    >
      {text}
    </span>
  </div>
);

const fadeIn = (frame: number, a: number, b: number) =>
  interpolate(frame, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// --- Animated dashed sea route (strip coordinates, quadratic bezier) ---------
interface Pt {
  fx: number;
  fy: number;
}
const bezPt = (p0: Pt, c: Pt, p1: Pt, t: number): Pt => {
  const u = 1 - t;
  return {
    fx: u * u * p0.fx + 2 * u * t * c.fx + t * t * p1.fx,
    fy: u * u * p0.fy + 2 * u * t * c.fy + t * t * p1.fy,
  };
};

const RouteLine: React.FC<{
  p0: Pt;
  c: Pt;
  p1: Pt;
  start: number;
  dur: number;
  baseOpacity?: number;
}> = ({ p0, c, p1, start, dur, baseOpacity = 0.3 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + dur], [0, 1], easeO);
  const SAMPLES = 44;
  const shown = Math.max(2, Math.ceil(SAMPLES * p));
  const pts: string[] = [];
  for (let i = 0; i < shown; i++) {
    const pt = bezPt(p0, c, p1, (i / SAMPLES) * p);
    pts.push(`${(pt.fx * 3840).toFixed(1)},${(pt.fy * 1920).toFixed(1)}`);
  }
  const head = bezPt(p0, c, p1, p);
  const done = p >= 1;
  return (
    <g>
      {/* faint full route (the "chart") */}
      <path
        d={`M ${p0.fx * 3840} ${p0.fy * 1920} Q ${c.fx * 3840} ${c.fy * 1920} ${p1.fx * 3840} ${p1.fy * 1920}`}
        stroke="#FFD400"
        strokeWidth={5}
        fill="none"
        strokeDasharray="18 13"
        opacity={baseOpacity}
        strokeLinecap="round"
      />
      {/* bright revealed portion with flowing dashes */}
      <polyline
        points={pts.join(" ")}
        stroke="rgba(0,0,0,0.45)"
        strokeWidth={11}
        fill="none"
        strokeDasharray="18 13"
        strokeDashoffset={-frame * 1.6}
        strokeLinecap="round"
      />
      <polyline
        points={pts.join(" ")}
        stroke="#FFD400"
        strokeWidth={6}
        fill="none"
        strokeDasharray="18 13"
        strokeDashoffset={-frame * 1.6}
        strokeLinecap="round"
      />
      {/* travelling head dot (compact: several routes share the Palembang
          origin, so the v2-sized dot+halo piled up into blobs) */}
      <circle
        cx={head.fx * 3840}
        cy={head.fy * 1920}
        r={19}
        fill="none"
        stroke="rgba(255,212,0,0.45)"
        strokeWidth={3}
      />
      <circle
        cx={head.fx * 3840}
        cy={head.fy * 1920}
        r={done ? 9 : 11}
        fill="#FFD400"
        stroke="#FFFFFF"
        strokeWidth={4}
      />
    </g>
  );
};

// --- Seg-02: Sriwijaya, maritime empire (local 0..1067) ------------------------
// Coordinates verified against Gemini research (parent, 2026-12-06):
// Palembang 2.9909S 104.7565E; Selat Malaka pin 1.3521N 103.8198E;
// Laut Jawa/Sunda 5.7S 110.0E.
const PALEMBANG: Pt = { fx: 0.791, fy: 0.51661 };
const MALAKA_MID: Pt = { fx: 0.78167, fy: 0.49056 };
const MALAKA_PIN: Pt = { fx: 0.78839, fy: 0.4926 };
const MALAKA_NW: Pt = { fx: 0.77083, fy: 0.46889 };
const INDIA_PT: Pt = { fx: 0.72417, fy: 0.46667 };
const JAVA_PT: Pt = { fx: 0.80556, fy: 0.53167 };
const CHINA_PT: Pt = { fx: 0.80694, fy: 0.39722 };

const ShotSriwijaya: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam: Cam = {
    dispW:
      frame < 240
        ? interpolate(frame, [0, 240], [11800, 10100], easeIO)
        : interpolate(frame, [240, 1067], [10100, 11400], easeIO),
    cx:
      frame < 240
        ? interpolate(frame, [0, 240], [INDO.fx, 0.7935], easeIO)
        : interpolate(frame, [240, 1067], [0.7935, 0.7985], easeIO),
    cy:
      frame < 240
        ? interpolate(frame, [0, 240], [INDO.fy, 0.5095], easeIO)
        : interpolate(frame, [240, 1067], [0.5095, 0.5045], easeIO),
  };
  const sceneOpacity = fadeIn(frame, 0, 12);
  const pPal = project(PALEMBANG.fx, PALEMBANG.fy, cam);
  const pMal = project(MALAKA_MID.fx, MALAKA_MID.fy, cam);
  const pMalPin = project(MALAKA_PIN.fx, MALAKA_PIN.fy, cam);
  const pIndia = project(INDIA_PT.fx, INDIA_PT.fy, cam);
  const pChina = project(CHINA_PT.fx, CHINA_PT.fy, cam);
  const pJava = project(JAVA_PT.fx, JAVA_PT.fy, cam);
  const palPop = spring({
    fps,
    frame: frame - 80,
    config: { damping: 130, stiffness: 160 },
    durationInFrames: 20,
  });
  const malPop = spring({
    fps,
    frame: frame - 460,
    config: { damping: 130, stiffness: 160 },
    durationInFrames: 20,
  });
  const spherePal = fadeIn(frame, 520, 620) * 0.85;
  const sphereMal = fadeIn(frame, 560, 660) * 0.7;
  return (
    <AbsoluteFill style={{ opacity: sceneOpacity }}>
      <WorldMap cam={cam}>
        <svg
          style={{ position: "absolute", left: 0, top: 0 }}
          width={cam.dispW * 2}
          height={cam.dispW / 2}
          viewBox="0 0 7680 1920"
          preserveAspectRatio="none"
        >
          <RouteLine
            p0={PALEMBANG}
            c={{ fx: 0.7845, fy: 0.4955 }}
            p1={MALAKA_NW}
            start={210}
            dur={240}
          />
          <RouteLine
            p0={PALEMBANG}
            c={{ fx: 0.762, fy: 0.493 }}
            p1={INDIA_PT}
            start={330}
            dur={260}
          />
          <RouteLine
            p0={PALEMBANG}
            c={{ fx: 0.796, fy: 0.5275 }}
            p1={JAVA_PT}
            start={300}
            dur={200}
          />
          <RouteLine
            p0={PALEMBANG}
            c={{ fx: 0.803, fy: 0.462 }}
            p1={CHINA_PT}
            start={420}
            dur={280}
          />
        </svg>
      </WorldMap>
      {spherePal > 0 ? (
        <GlowEllipse x={pPal.x} y={pPal.y} w={780} h={480} opacity={spherePal} />
      ) : null}
      {sphereMal > 0 ? (
        <GlowEllipse x={pMal.x} y={pMal.y} w={430} h={270} opacity={sphereMal} />
      ) : null}
      {frame > 78 ? (
        <Pin
          x={pPal.x}
          y={pPal.y}
          label="Palembang"
          sub="Pusat Kerajaan Sriwijaya"
          pop={Math.max(0, palPop)}
        />
      ) : null}
      {frame > 458 ? (
        <Pin
          x={pMalPin.x}
          y={pMalPin.y}
          label="Selat Malaka"
          sub="Jalur wajib India ⇄ Tiongkok"
          pop={Math.max(0, malPop)}
          color="#4FC3F7"
        />
      ) : null}
      <MapLabel x={pIndia.x} y={pIndia.y} text="India" opacity={fadeIn(frame, 600, 630)} />
      <MapLabel x={pJava.x} y={pJava.y} text="Laut Jawa" opacity={fadeIn(frame, 510, 540)} />
      {/* I-Tsing note: 1.000+ Buddhist monks studied in Srivijaya — lands as
          the narration reaches "pusat belajar Buddha" (~71% of seg-02). */}
      <MapLabel
        x={pPal.x}
        y={pPal.y + 138}
        text="1.000+ biksu Buddha — catatan I-Tsing"
        opacity={fadeIn(frame, 770, 800) * (1 - fadeIn(frame, 1010, 1040))}
        color="#FFD400"
      />
      <MapLabel
        x={pChina.x}
        y={pChina.y}
        text="Tiongkok"
        opacity={fadeIn(frame, 710, 740)}
      />
      <Sequence from={96} durationInFrames={150} layout="none">
        <EmphasisBadge big="600 TAHUN" pill="SRIVIJAYA" dur={150} />
      </Sequence>
    </AbsoluteFill>
  );
};

// --- Seg-03: Yupa, Kutai (local 0..989) -----------------------------------------
// Muara Kaman, Kutai Kartanegara: 0.1606S, 116.7118E (Gemini research).
const KUTAI: Pt = { fx: 0.8242, fy: 0.50089 };
const MAHAKAM_MOUTH: Pt = { fx: 0.82667, fy: 0.50333 };

// Inscription-stone panel: an SVG stele with carved glyph-like rows.
const YupaPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    fps,
    frame,
    config: { damping: 120, stiffness: 150 },
    durationInFrames: 24,
  });
  const opacity = Math.min(
    Math.max(0, pop),
    interpolate(frame, [500, 530], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const sway = Math.sin(frame / 26) * 0.7;
  // Carved rows: wavy glyph-like strokes, generated deterministically.
  const rows: string[] = [];
  for (let r = 0; r < 7; r++) {
    const y = 168 + r * 44;
    let d = `M 96 ${y}`;
    for (let g = 0; g < 6; g++) {
      d += ` q 11 -17 22 0 t 22 0`;
      if (g % 2 === 0) d += ` m 6 -8 l 0 16 m -6 -8`;
    }
    rows.push(d);
  }
  return (
    <div
      style={{
        position: "absolute",
        right: 52,
        top: 520,
        width: 400,
        opacity,
        transform: `scale(${interpolate(pop, [0, 1], [0.72, 1])}) rotate(${sway}deg)`,
        transformOrigin: "bottom center",
      }}
    >
      <svg width="400" height="600" viewBox="0 0 400 600">
        <defs>
          <linearGradient id="stone" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9a8871" />
            <stop offset="55%" stopColor="#77694f" />
            <stop offset="100%" stopColor="#57492f" />
          </linearGradient>
        </defs>
        <path
          d="M 52 560 L 52 190 Q 52 60 200 34 Q 348 60 348 190 L 348 560 Z"
          fill="url(#stone)"
          stroke="rgba(0,0,0,0.55)"
          strokeWidth={5}
        />
        <path
          d="M 70 545 L 70 195 Q 70 78 200 54 Q 330 78 330 195 L 330 545"
          fill="none"
          stroke="rgba(255,240,200,0.28)"
          strokeWidth={3}
        />
        <circle cx={200} cy={112} r={26} fill="none" stroke="rgba(30,20,8,0.55)" strokeWidth={5} />
        <circle cx={200} cy={112} r={9} fill="rgba(30,20,8,0.55)" />
        {rows.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            stroke="rgba(28,19,7,0.6)"
            strokeWidth={5}
            strokeLinecap="round"
          />
        ))}
        <rect x={30} y={548} width={340} height={30} rx={8} fill="#453723" />
        <rect x={16} y={574} width={368} height={20} rx={8} fill="#382c19" />
      </svg>
      <div
        style={{
          marginTop: 14,
          backgroundColor: "rgba(6,10,16,0.9)",
          borderLeft: "7px solid #FFD400",
          borderRadius: 10,
          padding: "10px 18px 12px 16px",
          boxShadow: "0 8px 26px rgba(0,0,0,0.5)",
        }}
      >
        <div
          style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: "#FFFFFF" }}
        >
          7 YUPA
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 23,
            color: "#FFD400",
            marginTop: 2,
          }}
        >
          tiang batu bertulis huruf Pallawa
        </div>
      </div>
    </div>
  );
};

const ShotYupa: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam: Cam =
    frame < 230
      ? {
          dispW: interpolate(frame, [0, 230], [9200, 13800], easeIO),
          cx: interpolate(frame, [0, 230], [0.812, 0.8248], easeIO),
          cy: interpolate(frame, [0, 230], [0.505, 0.501], easeIO),
        }
      : {
          dispW: interpolate(frame, [230, 989], [13800, 14600], easeIO),
          cx: interpolate(frame, [230, 989], [0.8248, 0.8262], easeIO),
          cy: interpolate(frame, [230, 989], [0.501, 0.5002], easeIO),
        };
  const sceneOpacity = fadeIn(frame, 0, 10);
  const pKutai = project(KUTAI.fx, KUTAI.fy, cam);
  const pRiver = project(0.8228, 0.5008, cam);
  const pinPop = spring({
    fps,
    frame: frame - 150,
    config: { damping: 130, stiffness: 160 },
    durationInFrames: 20,
  });
  const ellipseOp = fadeIn(frame, 140, 175) * 0.9;
  return (
    <AbsoluteFill style={{ opacity: sceneOpacity }}>
      <WorldMap cam={cam}>
        <svg
          style={{ position: "absolute", left: 0, top: 0 }}
          width={cam.dispW * 2}
          height={cam.dispW / 2}
          viewBox="0 0 7680 1920"
          preserveAspectRatio="none"
        >
          {/* Sungai Mahakam: from the delta inland to Kutai */}
          <path
            d={`M ${MAHAKAM_MOUTH.fx * 3840} ${MAHAKAM_MOUTH.fy * 1920} Q ${0.8245 * 3840} ${0.5022 * 1920} ${0.8205 * 3840} ${0.4995 * 1920}`}
            stroke="rgba(79,195,247,0.9)"
            strokeWidth={5}
            fill="none"
            strokeDasharray="14 10"
            strokeDashoffset={-frame * 1.2}
            strokeLinecap="round"
            opacity={fadeIn(frame, 180, 220)}
          />
        </svg>
      </WorldMap>
      {ellipseOp > 0 ? (
        <GlowEllipse x={pKutai.x} y={pKutai.y} w={440} h={290} opacity={ellipseOp} />
      ) : null}
      {frame > 148 ? (
        <Pin
          x={pKutai.x}
          y={pKutai.y}
          label="Kutai"
          sub="Kalimantan Timur"
          pop={Math.max(0, pinPop)}
        />
      ) : null}
      <MapLabel
        x={pRiver.x}
        y={pRiver.y + 64}
        text="Sungai Mahakam"
        opacity={fadeIn(frame, 260, 290)}
        color="#4FC3F7"
      />
      <Sequence from={270} durationInFrames={530} layout="none">
        <YupaPanel />
      </Sequence>
      <Sequence from={320} durationInFrames={150} layout="none">
        <EmphasisBadge big="ABAD KE-4" pill="PRASASTI TERTUA" dur={150} />
      </Sequence>
    </AbsoluteFill>
  );
};

// --- Count-up: 20.000 ekor sapi (sedekah Mulawarman, tercatat di Yupa) --------
// Sisi Terang-style number emphasis (Gemini research). Lands in seg-04 as
// the narration reaches "menggelar upacara besar dan mencatatnya" (~52%).
const CowSilhouette: React.FC = () => (
  <svg width="188" height="124" viewBox="0 0 230 150">
    <g fill="#EDE6D6">
      {/* tail */}
      <path
        d="M46 40 q-16 28 -9 56 l7 0 q-5 -26 8 -48 Z"
        fill="#EDE6D6"
      />
      {/* body */}
      <ellipse cx={108} cy={60} rx={64} ry={27} />
      {/* head */}
      <path d="M158 40 L188 34 L200 50 L194 76 L174 84 L160 68 Z" />
      {/* horns */}
      <path d="M164 38 q-8 -12 -18 -13 q8 6 10 15 Z" />
      <path d="M186 33 q0 -13 8 -19 q-2 10 -1 19 Z" />
      {/* ear */}
      <ellipse cx={166} cy={52} rx={10} ry={5} transform="rotate(28 166 52)" />
      {/* legs */}
      <rect x={58} y={78} width={10} height={38} rx={4} />
      <rect x={80} y={80} width={10} height={36} rx={4} />
      <rect x={126} y={80} width={10} height={36} rx={4} />
      <rect x={148} y={78} width={10} height={38} rx={4} />
      {/* udder */}
      <ellipse cx={126} cy={86} rx={13} ry={7} />
    </g>
    <circle cx={184} cy={56} r={3.4} fill="#101418" />
  </svg>
);

const CowCountUp: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    fps,
    frame,
    config: { damping: 120, stiffness: 160 },
    durationInFrames: 20,
  });
  const count = Math.round(
    interpolate(frame, [16, 108], [0, 20000], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    })
  );
  const formatted = String(count).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const opacity = Math.min(
    Math.max(0, pop),
    interpolate(frame, [dur - 16, dur - 1], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  return (
    <div
      style={{
        position: "absolute",
        left: 54,
        top: 612,
        opacity,
        transform: `scale(${interpolate(pop, [0, 1], [0.75, 1])})`,
        transformOrigin: "left center",
        display: "flex",
        alignItems: "center",
        gap: 22,
        backgroundColor: "rgba(6,10,16,0.9)",
        borderLeft: "7px solid #FFD400",
        borderRadius: 14,
        padding: "18px 28px 18px 20px",
        boxShadow: "0 12px 36px rgba(0,0,0,0.55)",
      }}
    >
      <CowSilhouette />
      <div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 66,
            lineHeight: 1,
            color: "#FFD400",
            WebkitTextStroke: "2px #000000",
            textShadow: "0 3px 0 rgba(0,0,0,0.9)",
            whiteSpace: "nowrap",
          }}
        >
          {formatted}
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 27,
            letterSpacing: 2,
            color: "#FFFFFF",
            marginTop: 7,
            whiteSpace: "nowrap",
          }}
        >
          EKOR SAPI
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 22,
            color: "#FFD400",
            marginTop: 3,
            whiteSpace: "nowrap",
          }}
        >
          sedekah Mulawarman kepada Brahmana
        </div>
      </div>
    </div>
  );
};

// --- Seg-04: Kutai, closing (local 0..903) ---------------------------------------
const ShotKutai: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam: Cam =
    frame < 560
      ? {
          dispW: interpolate(frame, [0, 560], [14600, 13800], easeIO),
          cx: interpolate(frame, [0, 560], [0.8262, 0.8253], easeIO),
          cy: interpolate(frame, [0, 560], [0.5002, 0.501], easeIO),
        }
      : {
          dispW: interpolate(frame, [560, 903], [13800, 8100], easeIO),
          cx: interpolate(frame, [560, 903], [0.8253, INDO.fx], easeIO),
          cy: interpolate(frame, [560, 903], [0.501, INDO.fy], easeIO),
        };
  const sceneOpacity = fadeIn(frame, 0, 10);
  const pKutai = project(KUTAI.fx, KUTAI.fy, cam);
  const pinPop = spring({
    fps,
    frame: frame - 40,
    config: { damping: 130, stiffness: 160 },
    durationInFrames: 20,
  });
  const pinOpacity =
    Math.max(0, pinPop) *
    interpolate(frame, [540, 580], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const ellipseOp =
    0.9 *
    interpolate(frame, [560, 700], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  return (
    <AbsoluteFill style={{ opacity: sceneOpacity }}>
      <WorldMap cam={cam}>
        <svg
          style={{ position: "absolute", left: 0, top: 0 }}
          width={cam.dispW * 2}
          height={cam.dispW / 2}
          viewBox="0 0 7680 1920"
          preserveAspectRatio="none"
        >
          {/* Sungai Mahakam stays lit from seg-03, fades on the zoom-out */}
          <path
            d={`M ${MAHAKAM_MOUTH.fx * 3840} ${MAHAKAM_MOUTH.fy * 1920} Q ${0.8245 * 3840} ${0.5022 * 1920} ${0.8205 * 3840} ${0.4995 * 1920}`}
            stroke="rgba(79,195,247,0.9)"
            strokeWidth={5}
            fill="none"
            strokeDasharray="14 10"
            strokeDashoffset={-frame * 1.2}
            strokeLinecap="round"
            opacity={1 - fadeIn(frame, 560, 700)}
          />
        </svg>
      </WorldMap>
      {ellipseOp > 0 ? (
        <GlowEllipse x={pKutai.x} y={pKutai.y} w={440} h={290} opacity={ellipseOp} />
      ) : null}
      {frame > 38 && pinOpacity > 0 ? (
        <div style={{ opacity: pinOpacity }}>
          <Pin
            x={pKutai.x}
            y={pKutai.y}
            label="Kerajaan Kutai"
            sub="Kalimantan Timur"
            pop={Math.max(0, pinPop)}
          />
        </div>
      ) : null}
      <Sequence from={80} durationInFrames={150} layout="none">
        <EmphasisBadge
          big="KERAJAAN HINDU TERTUA"
          pill="DI INDONESIA"
          bigSize={62}
          dur={150}
        />
      </Sequence>
      <Sequence from={455} durationInFrames={175} layout="none">
        <CowCountUp dur={175} />
      </Sequence>
    </AbsoluteFill>
  );
};

// --- Assembly ----------------------------------------------------------------------
export const Short2MenitVideo: React.FC = () => {
  return (
    <ScaleV>
      <AbsoluteFill style={{ backgroundColor: "#04182e" }}>
        {/* Seg-01 (0-864): the approved v2 map animation, reused as-is */}
        <Sequence from={0} durationInFrames={175} layout="none">
          <ShotA />
        </Sequence>
        <Sequence from={160} durationInFrames={88} layout="none">
          <ShotRun />
        </Sequence>
        <Sequence from={240} durationInFrames={275} layout="none">
          <ShotPan />
        </Sequence>
        <Sequence from={505} durationInFrames={150} layout="none">
          <ShotManhattan />
        </Sequence>
        <Sequence from={645} durationInFrames={219} layout="none">
          <ShotClosing />
        </Sequence>
        {/* Seg-02 (864-1932): Sriwijaya */}
        <Sequence from={864} durationInFrames={1068} layout="none">
          <ShotSriwijaya />
        </Sequence>
        {/* Seg-03 (1932-2922): Yupa */}
        <Sequence from={1932} durationInFrames={990} layout="none">
          <ShotYupa />
        </Sequence>
        {/* Seg-04 (2922-3826): Kutai + closing zoom-out */}
        <Sequence from={2922} durationInFrames={904} layout="none">
          <ShotKutai />
        </Sequence>
        {/* Readability gradients */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0.30) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.74) 100%)",
          }}
        />
        {/* Watermark — top-left, like the reference */}
        <div
          style={{
            position: "absolute",
            top: 46,
            left: 50,
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 29,
            letterSpacing: 3,
            color: "rgba(255,255,255,0.55)",
            textShadow: "0 2px 6px rgba(0,0,0,0.6)",
          }}
        >
          KISAH SEJARAH DUNIA
        </div>
        {/* Seg-01 motion graphics (same timing as the mini) */}
        <Sequence from={9} durationInFrames={105} layout="none">
          <TitlePop />
        </Sequence>
        <Sequence from={4} durationInFrames={100} layout="none">
          <YearBadge />
        </Sequence>
        <Sequence from={415} durationInFrames={133} layout="none">
          <NutmegInset />
        </Sequence>
        <Sequence from={520} durationInFrames={125} layout="none">
          <BredaPill />
        </Sequence>
        <Sequence from={612} durationInFrames={118} layout="none">
          <KisahBadge />
        </Sequence>
        {/* Karaoke subtitles across all 4 segments (v3 presentation) */}
        <Karaoke2 />
        {/* Audio: concatenated narration + looping quiet backsound */}
        <Audio src={staticFile("short/seg-0104.mp3")} />
        <Audio src={staticFile("short/backsound-short.mp3")} volume={0.1} loop />
      </AbsoluteFill>
    </ScaleV>
  );
};
