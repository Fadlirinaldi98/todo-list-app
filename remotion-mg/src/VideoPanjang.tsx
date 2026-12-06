import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Loop,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT } from "./fonts";
import data from "../overlays.json";
import subtitles from "./long-subtitles.json";

// ---------------------------------------------------------------------------
// VideoPanjang — Kisah Sejarah Dunia run3, FULL-LENGTH Remotion-first rebuild
// (user decision 2026-12-06 21:13 WIB: CapCut-base path CANCELLED).
// 1920x1080, 30fps, 880.71s (26.422 frames). Visuals are 98% motion graphics
// (user standard 2026-12-06 22:45 WIB): animated satellite-map scenes
// (zoom/pan, glowing highlights, label pins, dashed animated routes) and
// SVG/CSS object panels (temple, manuscript, ship, letters, flag, stadium).
// Real photo/footage inserts are capped at 2% of runtime: only THREE remain —
// Diponegoro painting (seg-14, 150f), Proklamasi photo (seg-21, 150f) and the
// Pexels islands clip (seg-27, 150f) = 450f = 15.0s = 1.70%. Every other
// former photo card is now an MgCard (pure SVG illustration, same caption and
// timing). Insert cards NEVER enter the subtitle zone: every card's bottom
// edge stays >= 200px above the frame bottom. Narration: per-segment MP3s in
// public/long/, backsound looped at low volume. Subtitles: regular
// sentence cues (long-subtitles.json, built from the locked segment texts,
// proportional timing inside each segment). Overlay moments (LowerThird,
// Emphasis, DiagramShow) follow overlays.json exactly — same spec as the
// old finishing composition, but rendered natively at 1920x1080.
// ---------------------------------------------------------------------------

export const LONG_TOTAL_FRAMES = 26422;
const FPS = 30;
const GOLD = "#FFD400";

const segStartS = data.segmentStart as Record<string, number>;
const ltTitles = data.lowerThirdTitles as Record<string, string>;
const emphasisMap = data.emphasis as Record<string, string>;

export const SEG_START_F: number[] = [];
for (let s = 1; s <= 28; s++) SEG_START_F.push(Math.round(segStartS[String(s)] * FPS));
export const SEG_DUR_F: number[] = SEG_START_F.map((f, i) =>
  i < 27 ? SEG_START_F[i + 1] - f : LONG_TOTAL_FRAMES - f
);

// --- small helpers -----------------------------------------------------------
const CL = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const easeIO = { ...CL, easing: Easing.inOut(Easing.cubic) } as const;
const easeO = { ...CL, easing: Easing.out(Easing.cubic) } as const;
const ap = (frame: number, a: number, b: number) =>
  interpolate(frame, [a, b], [0, 1], CL);
const apE = (frame: number, a: number, b: number) =>
  interpolate(frame, [a, b], [0, 1], easeO);
const usePop = (delay: number, dur = 20) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    fps,
    frame: frame - delay,
    config: { damping: 120, stiffness: 160 },
    durationInFrames: dur,
  });
};

// --- map geometry (equirectangular Blue Marble fractions) --------------------
interface Pt {
  fx: number;
  fy: number;
}
interface Cam {
  cx: number;
  cy: number;
  dispW: number;
}
const projectL = (fx: number, fy: number, cam: Cam) => ({
  x: (fx - cam.cx) * cam.dispW + 960,
  y: (fy - cam.cy) * (cam.dispW / 2) + 540,
});
// Piecewise camera track: keys = [frame, cam] pairs, eased between keys.
const camTrack = (frame: number, keys: Array<[number, Cam]>): Cam => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, c0] = keys[i];
    const [f1, c1] = keys[i + 1];
    if (frame <= f1) {
      const t = interpolate(frame, [f0, f1], [0, 1], easeIO);
      return {
        cx: c0.cx + (c1.cx - c0.cx) * t,
        cy: c0.cy + (c1.cy - c0.cy) * t,
        dispW: c0.dispW + (c1.dispW - c0.dispW) * t,
      };
    }
  }
  return keys[keys.length - 1][1];
};

const RUN: Pt = { fx: 0.86022, fy: 0.52528 };
const MAN_E: Pt = { fx: 0.29447 + 1, fy: 0.27383 }; // Manhattan, eastward copy
const INDO: Pt = { fx: 0.82778, fy: 0.51111 };
const PALEMBANG: Pt = { fx: 0.791, fy: 0.51661 };
const MALAKA_MID: Pt = { fx: 0.78167, fy: 0.49056 };
const MALAKA_NW: Pt = { fx: 0.77083, fy: 0.46889 };
const INDIA: Pt = { fx: 0.72417, fy: 0.46667 };
const JAVA_SEA: Pt = { fx: 0.80556, fy: 0.53167 };
const CHINA: Pt = { fx: 0.80694, fy: 0.39722 };
const KUTAI: Pt = { fx: 0.8242, fy: 0.50089 };
const MAHAKAM_MOUTH: Pt = { fx: 0.8333, fy: 0.5083 };
const BOROBUDUR: Pt = { fx: 0.80611, fy: 0.54228 };
const TROWULAN: Pt = { fx: 0.81217, fy: 0.54194 };
const MAKASSAR: Pt = { fx: 0.83172, fy: 0.52861 };
const AUS_N: Pt = { fx: 0.86383, fy: 0.56922 };
const JAKARTA: Pt = { fx: 0.79669, fy: 0.53389 };
const TERNATE: Pt = { fx: 0.85386, fy: 0.49561 };
const TIDORE: Pt = { fx: 0.85389, fy: 0.49622 };
const YOGYA: Pt = { fx: 0.80658, fy: 0.54328 };
const MAGELANG: Pt = { fx: 0.80617, fy: 0.5415 };
const SOLO: Pt = { fx: 0.80786, fy: 0.54206 };
const ACEH: Pt = { fx: 0.76478, fy: 0.46917 };
const SUMEDANG: Pt = { fx: 0.79978, fy: 0.53811 };
const BANDUNG: Pt = { fx: 0.79892, fy: 0.53844 };
const SURABAYA: Pt = { fx: 0.81319, fy: 0.54028 };
const LISBON: Pt = { fx: 0.475, fy: 0.285 };
const EGYPT: Pt = { fx: 0.586, fy: 0.322 };
const ETHIOPIA: Pt = { fx: 0.605, fy: 0.45 };

// --- landscape world map ------------------------------------------------------
const WorldMapL: React.FC<{
  cam: Cam;
  opacity?: number;
  brightness?: number;
  children?: React.ReactNode;
}> = ({ cam, opacity = 1, brightness = 1, children }) => {
  const dispH = cam.dispW / 2;
  const left = 960 - cam.cx * cam.dispW;
  const top = 540 - cam.cy * dispH;
  return (
    <AbsoluteFill
      style={{ overflow: "hidden", backgroundColor: "#04182e", opacity }}
    >
      <div
        style={{
          position: "absolute",
          left,
          top,
          width: cam.dispW * 2,
          height: dispH,
          filter: brightness !== 1 ? `brightness(${brightness})` : undefined,
        }}
      >
        <Img
          src={staticFile("short/map-world.jpg")}
          style={{ position: "absolute", left: 0, top: 0, width: cam.dispW, height: dispH }}
        />
        <Img
          src={staticFile("short/map-world.jpg")}
          style={{ position: "absolute", left: cam.dispW, top: 0, width: cam.dispW, height: dispH }}
        />
      </div>
      {children}
    </AbsoluteFill>
  );
};

// --- glowing highlight ellipse (screen space) ---------------------------------
const GlowL: React.FC<{
  pt: Pt;
  cam: Cam;
  w: number;
  h: number;
  opacity: number;
  color?: string;
}> = ({ pt, cam, w, h, opacity, color = GOLD }) => {
  const frame = useCurrentFrame();
  const p = projectL(pt.fx, pt.fy, cam);
  const pulse = 1 + 0.045 * Math.sin(frame / 5);
  return (
    <div
      style={{
        position: "absolute",
        left: p.x - w / 2,
        top: p.y - h / 2,
        width: w,
        height: h,
        borderRadius: "50%",
        border: `5px solid ${color}`,
        boxShadow: `0 0 44px ${color}, inset 0 0 44px ${color}`,
        opacity: opacity * 0.9,
        transform: `scale(${pulse})`,
        pointerEvents: "none",
      }}
    />
  );
};

// --- label pin (screen space) ---------------------------------------------------
const PinL: React.FC<{
  pt: Pt;
  cam: Cam;
  label: string;
  sub?: string;
  pop: number;
  color?: string;
  labelBelow?: boolean;
}> = ({ pt, cam, label, sub, pop, color = GOLD, labelBelow = false }) => {
  const frame = useCurrentFrame();
  const p = projectL(pt.fx, pt.fy, cam);
  const pulse = 1 + 0.18 * Math.sin(frame / 4.5);
  if (pop <= 0) return null;
  return (
    <div style={{ position: "absolute", left: p.x, top: p.y, width: 0, height: 0 }}>
      <div
        style={{
          position: "absolute",
          left: -24,
          top: -24,
          width: 48,
          height: 48,
          borderRadius: "50%",
          border: `4px solid ${color}`,
          opacity: 0.55,
          transform: `scale(${pulse})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -9,
          top: -9,
          width: 18,
          height: 18,
          borderRadius: "50%",
          backgroundColor: color,
          border: "3px solid #FFFFFF",
          boxShadow: "0 2px 10px rgba(0,0,0,0.6)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          ...(labelBelow ? { top: 30 } : { bottom: 30 }),
          transform: `translateX(-50%) scale(${pop})`,
          transformOrigin: labelBelow ? "top center" : "bottom center",
          backgroundColor: "rgba(6,10,16,0.88)",
          borderLeft: `6px solid ${color}`,
          borderRadius: 10,
          padding: "8px 18px 10px 14px",
          whiteSpace: "nowrap",
          boxShadow: "0 8px 26px rgba(0,0,0,0.5)",
          opacity: pop,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, lineHeight: 1.1, color: "#FFFFFF" }}>
          {label}
        </div>
        {sub ? (
          <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 20, color, marginTop: 2 }}>
            {sub}
          </div>
        ) : null}
      </div>
    </div>
  );
};

// --- animated dashed route (screen space, quadratic bezier) ---------------------
const bezPt = (p0: Pt, c: Pt, p1: Pt, t: number): Pt => {
  const u = 1 - t;
  return {
    fx: u * u * p0.fx + 2 * u * t * c.fx + t * t * p1.fx,
    fy: u * u * p0.fy + 2 * u * t * c.fy + t * t * p1.fy,
  };
};
const RouteL: React.FC<{
  p0: Pt;
  c: Pt;
  p1: Pt;
  cam: Cam;
  start: number;
  dur: number;
  color?: string;
  baseOpacity?: number;
  width?: number;
}> = ({ p0, c, p1, cam, start, dur, color = GOLD, baseOpacity = 0.3, width = 5 }) => {
  const frame = useCurrentFrame();
  const p = apE(frame, start, start + dur);
  const chartIn = ap(frame, start - 40, start + 5);
  const SAMPLES = 44;
  const shown = Math.max(2, Math.ceil(SAMPLES * p));
  const pts: string[] = [];
  for (let i = 0; i < shown; i++) {
    const pt = bezPt(p0, c, p1, (i / SAMPLES) * p);
    const s = projectL(pt.fx, pt.fy, cam);
    pts.push(`${s.x.toFixed(1)},${s.y.toFixed(1)}`);
  }
  const head = bezPt(p0, c, p1, p);
  const hs = projectL(head.fx, head.fy, cam);
  const a = projectL(p0.fx, p0.fy, cam);
  const cc = projectL(c.fx, c.fy, cam);
  const b = projectL(p1.fx, p1.fy, cam);
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
    >
      <path
        d={`M ${a.x} ${a.y} Q ${cc.x} ${cc.y} ${b.x} ${b.y}`}
        stroke={color}
        strokeWidth={width}
        fill="none"
        strokeDasharray="16 12"
        opacity={baseOpacity * chartIn}
        strokeLinecap="round"
      />
      <polyline
        points={pts.join(" ")}
        stroke="rgba(0,0,0,0.45)"
        strokeWidth={width + 5}
        fill="none"
        strokeDasharray="16 12"
        strokeDashoffset={-frame * 1.6}
        strokeLinecap="round"
      />
      <polyline
        points={pts.join(" ")}
        stroke={color}
        strokeWidth={width}
        fill="none"
        strokeDasharray="16 12"
        strokeDashoffset={-frame * 1.6}
        strokeLinecap="round"
      />
      {p > 0 && p < 1 ? (
        <>
          <circle cx={hs.x} cy={hs.y} r={17} fill="none" stroke={color} strokeWidth={3} opacity={0.5} />
          <circle cx={hs.x} cy={hs.y} r={9} fill={color} stroke="#FFFFFF" strokeWidth={3} />
        </>
      ) : null}
    </svg>
  );
};

// --- generic label chip -----------------------------------------------------------
const Chip: React.FC<{
  pop: number;
  style?: React.CSSProperties;
  accent?: string;
  fontSize?: number;
  children: React.ReactNode;
}> = ({ pop, style, accent = GOLD, fontSize = 26, children }) => {
  if (pop <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        opacity: pop,
        transform: `scale(${interpolate(pop, [0, 1], [0.8, 1])})`,
        backgroundColor: "rgba(6,10,16,0.88)",
        borderLeft: `6px solid ${accent}`,
        borderRadius: 10,
        padding: "12px 22px 14px 18px",
        boxShadow: "0 8px 26px rgba(0,0,0,0.5)",
        fontFamily: FONT,
        fontWeight: 700,
        fontSize,
        color: "#FFFFFF",
        lineHeight: 1.25,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// --- framed photo / video insert (small, <= ~6s on screen) ------------------------
export const PhotoCard: React.FC<{
  src: string;
  caption: string;
  dur: number;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
  video?: boolean;
}> = ({ src, caption, dur, width = 560, height = 370, style, video = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ fps, frame, config: { damping: 130, stiffness: 170 }, durationInFrames: 20 });
  const fadeOut = interpolate(frame, [dur - 12, dur - 1], [1, 0], CL);
  const opacity = Math.min(Math.max(0, pop), fadeOut);
  const kb = interpolate(frame, [0, dur], [1.0, 1.09], CL);
  return (
    <div
      style={{
        position: "absolute",
        width,
        opacity,
        transform: `scale(${interpolate(pop, [0, 1], [0.82, 1])}) rotate(-1.2deg)`,
        borderRadius: 14,
        overflow: "hidden",
        border: "3px solid rgba(255,255,255,0.85)",
        boxShadow: "0 18px 50px rgba(0,0,0,0.6)",
        backgroundColor: "#000",
        ...style,
      }}
    >
      <div style={{ width, height, overflow: "hidden" }}>
        {video ? (
          <OffthreadVideo
            src={staticFile(src)}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb})` }}
            muted
          />
        ) : (
          <Img
            src={staticFile(src)}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb})` }}
          />
        )}
      </div>
      <div
        style={{
          backgroundColor: "rgba(6,10,16,0.92)",
          borderTop: `4px solid ${GOLD}`,
          padding: "8px 16px 10px",
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 20,
          color: "#FFFFFF",
        }}
      >
        {caption}
      </div>
    </div>
  );
};

// --- MG insert card (98% standard, 2026-12-06 22:45 WIB) ---------------------------
// Pure motion-graphics replacement for the old framed photo cards: an animated
// SVG illustration in the same framed card shell, same caption, same timing.
// The card pops in with a spring, floats gently, the art slowly zooms and a
// light shine sweeps across once. Placement rule: a card's bottom edge must
// stay >= 200px above the frame bottom (never inside the subtitle zone).
export const MgCard: React.FC<{
  caption: string;
  dur: number;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
  bg: string;
  children: React.ReactNode;
}> = ({ caption, dur, width = 520, height = 330, style, bg, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ fps, frame, config: { damping: 130, stiffness: 170 }, durationInFrames: 20 });
  const fadeOut = interpolate(frame, [dur - 12, dur - 1], [1, 0], CL);
  const opacity = Math.min(Math.max(0, pop), fadeOut);
  const zoom = interpolate(frame, [0, dur], [1.0, 1.07], CL);
  const floatY = Math.sin(frame / 24) * 5;
  const shineX = interpolate(frame, [14, Math.min(dur - 10, 110)], [-35, 135], CL);
  return (
    <div
      style={{
        position: "absolute",
        width,
        opacity,
        transform: `scale(${interpolate(pop, [0, 1], [0.82, 1])}) rotate(-1.2deg) translateY(${floatY}px)`,
        borderRadius: 14,
        overflow: "hidden",
        border: "3px solid rgba(255,255,255,0.85)",
        boxShadow: "0 18px 50px rgba(0,0,0,0.6)",
        backgroundColor: "#0a141f",
        ...style,
      }}
    >
      <div style={{ width, height, overflow: "hidden", position: "relative", background: bg }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})` }}>{children}</div>
        <div
          style={{
            position: "absolute",
            top: -20,
            bottom: -20,
            width: 90,
            left: `${shineX}%`,
            background: "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.16) 50%, rgba(255,255,255,0) 100%)",
            transform: "skewX(-14deg)",
            pointerEvents: "none",
          }}
        />
      </div>
      <div
        style={{
          backgroundColor: "rgba(6,10,16,0.92)",
          borderTop: `4px solid ${GOLD}`,
          padding: "8px 16px 10px",
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 20,
          color: "#FFFFFF",
        }}
      >
        {caption}
      </div>
    </div>
  );
};

// --- MG glyph illustrations (SVG, viewBox 0 0 400 300, slice) -----------------------
const glyphSvg = (children: React.ReactNode) => (
  <svg width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    {children}
  </svg>
);

// Seg-01: stylised old map of Manhattan c.1660 (Castello Plan as MG)
const GlyphCastello: React.FC = () =>
  glyphSvg(
    <>
      {Array.from({ length: 7 }).map((_, i) => (
        <line key={`v${i}`} x1={40 + i * 55} y1={0} x2={40 + i * 55} y2={300} stroke="rgba(120,90,40,0.25)" strokeWidth={1.5} />
      ))}
      {Array.from({ length: 5 }).map((_, i) => (
        <line key={`h${i}`} x1={0} y1={40 + i * 55} x2={400} y2={40 + i * 55} stroke="rgba(120,90,40,0.25)" strokeWidth={1.5} />
      ))}
      <path d="M 250 0 L 268 60 L 252 110 L 285 165 L 268 235 L 282 300 L 400 300 L 400 0 Z" fill="rgba(94,138,160,0.55)" />
      <path d="M 250 0 L 268 60 L 252 110 L 285 165 L 268 235 L 282 300" fill="none" stroke="#7a5c22" strokeWidth={4} />
      <path d="M 60 250 L 130 190 L 175 205 L 235 130" fill="none" stroke="#8a2f23" strokeWidth={3.5} strokeDasharray="10 8" />
      <g transform="translate(238,128)">
        <path d="M 0 -26 L 7 -8 L 26 -8 L 11 4 L 17 22 L 0 11 L -17 22 L -11 4 L -26 -8 L -7 -8 Z" fill={GOLD} stroke="#7a5c22" strokeWidth={2.5} />
      </g>
      <g transform="translate(72,66)" stroke="#7a5c22" fill="none" strokeWidth={2.5}>
        <circle r={24} />
        <path d="M 0 -32 L 6 0 L 0 32 L -6 0 Z" fill="#7a5c22" />
        <path d="M -32 0 L 0 6 L 32 0 L 0 -6 Z" fill="#7a5c22" />
      </g>
      <text x={118} y={272} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#6b4d15" letterSpacing={3}>
        1660
      </text>
    </>
  );

// Seg-03: Yupa stone pillar (MG)
const GlyphYupa: React.FC = () =>
  glyphSvg(
    <>
      <path d="M 148 268 L 148 110 Q 148 36 200 30 Q 252 36 252 110 L 252 268 Z" fill="#77694f" stroke="rgba(0,0,0,0.5)" strokeWidth={4} />
      <path d="M 162 258 L 162 112 Q 162 52 200 47 Q 238 52 238 112 L 238 258" fill="none" stroke="rgba(255,240,200,0.3)" strokeWidth={3} />
      {[0, 1, 2, 3, 4, 5].map((r) => {
        let d = `M 168 ${118 + r * 24}`;
        for (let g = 0; g < 4; g++) d += ` q 9 -13 18 0 t 18 0`;
        return <path key={r} d={d} fill="none" stroke="rgba(28,19,7,0.65)" strokeWidth={4} strokeLinecap="round" />;
      })}
      <circle cx={200} cy={82} r={13} fill="none" stroke="rgba(30,20,8,0.6)" strokeWidth={4} />
      <rect x={128} y={264} width={144} height={16} rx={5} fill="#453723" />
      <rect x={116} y={278} width={168} height={12} rx={5} fill="#382c19" />
    </>
  );

// Seg-05: Borobudur ship relief, etched style (MG)
const GlyphReliefShip: React.FC = () =>
  glyphSvg(
    <>
      <g stroke="rgba(240,225,190,0.9)" fill="none" strokeWidth={4} strokeLinecap="round">
        <path d="M 60 218 Q 200 252 340 218 L 316 248 Q 200 272 84 248 Z" />
        <line x1={168} y1={212} x2={168} y2={84} />
        <line x1={248} y1={214} x2={248} y2={112} />
        <path d="M 168 84 L 168 206 L 262 206 Z" />
        <path d="M 248 112 L 248 208 L 316 208 Z" />
        <path d="M 168 100 L 96 206 L 168 206 Z" />
        <path d="M 60 218 Q 40 196 34 172 Q 58 188 72 210 Z" />
        <path d="M 340 218 Q 360 198 366 176 Q 342 190 328 210 Z" />
      </g>
      {[0, 1].map((r) => (
        <path
          key={r}
          d={`M 30 ${262 + r * 16} q 22 -10 44 0 t 44 0 t 44 0 t 44 0 t 44 0 t 44 0 t 44 0`}
          fill="none"
          stroke="rgba(140,190,230,0.55)"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
      ))}
      <circle cx={332} cy={52} r={20} fill="none" stroke={GOLD} strokeWidth={4} opacity={0.9} />
      <circle cx={332} cy={52} r={7} fill={GOLD} />
    </>
  );

// Seg-07: lontar manuscript leaves (MG)
const GlyphLontar: React.FC = () =>
  glyphSvg(
    <>
      <defs>
        <linearGradient id="leafL" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c8a86a" />
          <stop offset="100%" stopColor="#a37f42" />
        </linearGradient>
      </defs>
      {[0, 1, 2].map((r) => (
        <g key={r} transform={`rotate(${r === 1 ? 1.6 : r === 2 ? -1.2 : 0} 200 ${92 + r * 62})`}>
          <rect x={36} y={66 + r * 62} width={328} height={44} rx={22} fill="url(#leafL)" stroke="rgba(60,40,10,0.6)" strokeWidth={2.5} />
          {(() => {
            let d = `M 62 ${90 + r * 62}`;
            for (let g = 0; g < 9; g++) d += ` q 10 -12 20 0 t 20 0`;
            return <path d={d} fill="none" stroke="rgba(52,34,8,0.75)" strokeWidth={3.5} strokeLinecap="round" />;
          })()}
          <circle cx={52} cy={88 + r * 62} r={5} fill="rgba(52,34,8,0.8)" />
          <circle cx={348} cy={88 + r * 62} r={5} fill="rgba(52,34,8,0.8)" />
        </g>
      ))}
      <circle cx={330} cy={248} r={24} fill="none" stroke={GOLD} strokeWidth={4} />
      <circle cx={330} cy={248} r={9} fill={GOLD} />
    </>
  );

// Seg-08: Mandar sailing boat (MG)
const GlyphPelari: React.FC = () =>
  glyphSvg(
    <>
      <g strokeLinecap="round">
        <path d="M 196 44 L 196 196 L 316 196 Z" fill="rgba(240,235,220,0.92)" stroke="rgba(0,0,0,0.3)" strokeWidth={3} />
        <path d="M 196 70 L 92 196 L 196 196 Z" fill="rgba(214,206,186,0.85)" stroke="rgba(0,0,0,0.3)" strokeWidth={3} />
        <line x1={196} y1={40} x2={196} y2={204} stroke="#8a6f47" strokeWidth={7} />
        <path d="M 62 204 Q 200 238 338 204 L 306 240 Q 200 262 94 240 Z" fill="#4a341f" stroke="rgba(0,0,0,0.4)" strokeWidth={3} />
        <path d="M 196 44 L 330 200 M 196 44 L 84 200" stroke="rgba(230,225,210,0.55)" strokeWidth={2.5} />
      </g>
      {[0, 1].map((r) => (
        <path
          key={r}
          d={`M 20 ${252 + r * 20} q 24 -11 48 0 t 48 0 t 48 0 t 48 0 t 48 0 t 48 0 t 48 0`}
          fill="none"
          stroke={r ? "rgba(79,195,247,0.4)" : "rgba(79,195,247,0.7)"}
          strokeWidth={4}
          strokeLinecap="round"
        />
      ))}
    </>
  );

// Seg-09: pinisi under construction — ribs + scaffolding (MG)
const GlyphPinisiBuild: React.FC = () =>
  glyphSvg(
    <>
      <g stroke="#8a6f47" strokeWidth={5} strokeLinecap="round" opacity={0.85}>
        <line x1={52} y1={52} x2={52} y2={252} />
        <line x1={348} y1={52} x2={348} y2={252} />
        <line x1={52} y1={86} x2={348} y2={86} />
        <line x1={52} y1={252} x2={348} y2={252} />
        <line x1={52} y1={252} x2={150} y2={86} />
        <line x1={348} y1={252} x2={250} y2={86} />
      </g>
      <path d="M 78 176 Q 200 214 322 176 L 296 224 Q 200 250 104 224 Z" fill="none" stroke="#d8b078" strokeWidth={6} />
      {[118, 158, 200, 242, 282].map((x, i) => (
        <path key={i} d={`M ${x} ${196 - Math.abs(200 - x) * 0.16} L ${x} 236`} stroke="#b98d54" strokeWidth={5} strokeLinecap="round" />
      ))}
      <line x1={70} y1={238} x2={330} y2={238} stroke="#6d5330" strokeWidth={6} strokeLinecap="round" />
      <g transform="translate(316,116) rotate(38)">
        <rect x={-5} y={-34} width={10} height={30} rx={3} fill="#c9d4e6" />
        <rect x={-3} y={-4} width={6} height={26} rx={3} fill="#8a6f47" />
      </g>
    </>
  );

// Seg-11: nutmeg fruit (MG)
const GlyphNutmeg: React.FC = () =>
  glyphSvg(
    <>
      <path d="M 200 30 Q 190 70 196 104" fill="none" stroke="#5d7a35" strokeWidth={6} strokeLinecap="round" />
      <path d="M 196 62 Q 130 30 84 58 Q 128 96 190 82 Z" fill="#5d7a35" />
      <path d="M 204 62 Q 272 26 318 56 Q 272 98 210 82 Z" fill="#6d8c40" />
      <ellipse cx={200} cy={182} rx={86} ry={102} fill="#e8dcc0" stroke="rgba(90,70,30,0.5)" strokeWidth={3} />
      <ellipse cx={200} cy={190} rx={56} ry={76} fill="#7a4a22" />
      <g stroke="#d23b2e" strokeWidth={7} fill="none" strokeLinecap="round">
        <path d="M 158 138 Q 200 168 242 138" />
        <path d="M 150 182 Q 200 214 250 182" />
        <path d="M 160 226 Q 200 252 240 226" />
        <path d="M 176 122 Q 186 190 172 244" />
        <path d="M 224 122 Q 214 190 228 244" />
      </g>
      <ellipse cx={200} cy={190} rx={26} ry={40} fill="#5d3416" />
      <ellipse cx={190} cy={172} rx={8} ry={14} fill="rgba(255,235,200,0.35)" />
    </>
  );

// Seg-12: clove sprig (MG)
const GlyphClove: React.FC = () =>
  glyphSvg(
    <>
      <path d="M 200 286 Q 196 190 200 96" fill="none" stroke="#5d7a35" strokeWidth={7} strokeLinecap="round" />
      <path d="M 200 200 Q 150 168 118 172 M 200 168 Q 252 138 282 142 M 200 226 Q 258 200 292 208" fill="none" stroke="#5d7a35" strokeWidth={5} strokeLinecap="round" />
      {[
        { x: 200, y: 74, s: 1.15 },
        { x: 112, y: 158, s: 0.95 },
        { x: 288, y: 128, s: 0.95 },
        { x: 298, y: 196, s: 0.8 },
        { x: 148, y: 236, s: 0.8 },
      ].map((b, i) => (
        <g key={i} transform={`translate(${b.x},${b.y}) scale(${b.s})`}>
          <path d="M 0 26 L 5 2 L -5 2 Z" fill="#8a5a30" />
          <path d="M -13 -12 L 13 -12 M 0 -24 L 0 0" stroke="#a33327" strokeWidth={8} strokeLinecap="round" />
          <circle cx={0} cy={-6} r={10} fill="#b8402f" />
          <circle cx={0} cy={-6} r={4.5} fill="#e07856" />
        </g>
      ))}
      {[
        { x: 66, y: 66 },
        { x: 338, y: 52 },
        { x: 316, y: 250 },
        { x: 74, y: 268 },
      ].map((s, i) => (
        <path key={i} d={`M ${s.x} ${s.y - 12} L ${s.x + 3.4} ${s.y - 3.4} L ${s.x + 12} ${s.y} L ${s.x + 3.4} ${s.y + 3.4} L ${s.x} ${s.y + 12} L ${s.x - 3.4} ${s.y + 3.4} L ${s.x - 12} ${s.y} L ${s.x - 3.4} ${s.y - 3.4} Z`} fill={GOLD} opacity={0.9} />
      ))}
    </>
  );

// Seg-15: gamelan kettle rack (MG)
const GlyphGamelan: React.FC = () =>
  glyphSvg(
    <>
      <rect x={52} y={196} width={296} height={20} rx={8} fill="#6d3b1f" />
      <rect x={66} y={216} width={16} height={44} fill="#54300f" />
      <rect x={318} y={216} width={16} height={44} fill="#54300f" />
      <path d="M 52 196 L 76 118 L 324 118 L 348 196" fill="none" stroke="#8a4d24" strokeWidth={9} />
      {[108, 200, 292].map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={168} rx={40} ry={27} fill="#b8862e" stroke="rgba(60,35,5,0.6)" strokeWidth={3} />
          <ellipse cx={x} cy={158} rx={17} ry={12} fill="#d9a83e" stroke="rgba(60,35,5,0.55)" strokeWidth={2.5} />
          <circle cx={x} cy={155} r={5} fill="#f4cd6a" />
        </g>
      ))}
      <g transform="translate(96,66) rotate(-32)">
        <rect x={-4} y={-8} width={8} height={52} rx={4} fill="#8a6f47" />
        <circle cx={0} cy={-16} r={13} fill="#a33327" />
      </g>
      <g transform="translate(308,60) rotate(28)">
        <rect x={-4} y={-8} width={8} height={52} rx={4} fill="#8a6f47" />
        <circle cx={0} cy={-16} r={13} fill="#a33327" />
      </g>
    </>
  );

// Seg-16: grave marker / nisan (MG)
const GlyphNisan: React.FC = () =>
  glyphSvg(
    <>
      <ellipse cx={200} cy={262} rx={130} ry={20} fill="rgba(20,40,22,0.55)" />
      <path d="M 158 258 L 158 128 Q 158 66 200 60 Q 242 66 242 128 L 242 258 Z" fill="#8d8272" stroke="rgba(0,0,0,0.5)" strokeWidth={4} />
      <path d="M 170 250 L 170 130 Q 170 80 200 75 Q 230 80 230 130 L 230 250" fill="none" stroke="rgba(255,245,220,0.3)" strokeWidth={3} />
      {[0, 1, 2].map((r) => {
        let d = `M 176 ${128 + r * 30}`;
        for (let g = 0; g < 2; g++) d += ` q 7 -11 14 0 t 14 0`;
        return <path key={r} d={d} fill="none" stroke="rgba(30,26,18,0.65)" strokeWidth={4} strokeLinecap="round" />;
      })}
      <circle cx={200} cy={102} r={9} fill="none" stroke="rgba(30,26,18,0.6)" strokeWidth={3.5} />
      <rect x={138} y={254} width={124} height={13} rx={5} fill="#6e6353" />
      {[
        { x: 118, y: 252, c: "#e86a8a" },
        { x: 282, y: 252, c: "#f2f2f2" },
        { x: 258, y: 264, c: "#e86a8a" },
      ].map((f, i) => (
        <g key={i} transform={`translate(${f.x},${f.y})`}>
          <path d="M 0 12 Q 2 2 0 -6" stroke="#4d7038" strokeWidth={3.5} fill="none" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 7} cy={-10 + Math.sin((a * Math.PI) / 180) * 7} r={5.5} fill={f.c} />
          ))}
          <circle cx={0} cy={-10} r={3.6} fill={GOLD} />
        </g>
      ))}
    </>
  );

// Seg-17: fountain pen nib + letter flourish (MG, Kartini's pen)
const GlyphPen: React.FC = () =>
  glyphSvg(
    <>
      <rect x={236} y={36} width={118} height={80} rx={8} fill="#efe7d3" stroke="rgba(90,70,40,0.5)" strokeWidth={3} transform="rotate(7 295 76)" />
      <path d="M 252 62 L 330 88 M 250 84 L 316 104" stroke="rgba(40,50,80,0.55)" strokeWidth={4} strokeLinecap="round" />
      <g transform="translate(150,168) rotate(38)">
        <path d="M 0 -118 Q 34 -52 22 22 Q 12 62 0 84 Q -12 62 -22 22 Q -34 -52 0 -118 Z" fill={GOLD} stroke="#8a6d1f" strokeWidth={3.5} />
        <circle cx={0} cy={6} r={8} fill="#2c2114" />
        <line x1={0} y1={14} x2={0} y2={66} stroke="#2c2114" strokeWidth={4} />
        <path d="M -20 -66 Q 0 -84 20 -66 M -24 -34 Q 0 -50 24 -34" fill="none" stroke="#8a6d1f" strokeWidth={3.5} />
      </g>
      <path d="M 196 252 q 26 -20 52 0 t 52 0 t 52 0" fill="none" stroke="rgba(230,235,245,0.85)" strokeWidth={4.5} strokeLinecap="round" />
      <circle cx={196} cy={252} r={5} fill="rgba(230,235,245,0.9)" />
    </>
  );

// Seg-22: hand stitching close-up (MG, Fatmawati)
const GlyphStitch: React.FC = () =>
  glyphSvg(
    <>
      <rect x={30} y={58} width={340} height={86} fill="#d23b2e" />
      <rect x={30} y={144} width={340} height={86} fill="#f2ede2" />
      <line x1={36} y1={144} x2={364} y2={144} stroke="#8a6f47" strokeWidth={5} strokeDasharray="16 11" />
      <path d="M 268 96 Q 306 130 292 168 Q 282 196 306 224" fill="none" stroke="#d9d9d9" strokeWidth={3.5} />
      <g transform="translate(292,168) rotate(24)">
        <line x1={0} y1={0} x2={30} y2={-24} stroke="#e8e8e8" strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={33} cy={-27} rx={8} ry={5} fill="none" stroke="#e8e8e8" strokeWidth={3.5} />
      </g>
      <g transform="translate(82,238)">
        <rect x={-26} y={-16} width={52} height={32} rx={6} fill="#8a6f47" />
        <ellipse cx={0} cy={-16} rx={26} ry={7} fill="#a5854f" />
        <path d="M -26 -4 L 26 -4 M -26 6 L 26 6" stroke="#d9c9a0" strokeWidth={3.5} />
      </g>
    </>
  );

// Seg-25: Gedung Merdeka facade + flags (MG)
const GlyphGedung: React.FC = () =>
  glyphSvg(
    <>
      {[96, 200, 304].map((x, i) => (
        <g key={i}>
          <line x1={x} y1={96} x2={x} y2={52} stroke="#c9d4e6" strokeWidth={3.5} />
          <path d={`M ${x} 52 l 30 8 l -30 8 Z`} fill={["#FF8A3D", "#2e9e52", "#3a6fd8"][i]} />
        </g>
      ))}
      <path d="M 60 148 L 200 96 L 340 148 Z" fill="#5d4a2f" stroke="rgba(0,0,0,0.45)" strokeWidth={3} />
      <rect x={52} y={148} width={296} height={22} rx={5} fill="#77694f" />
      {[86, 140, 194, 248, 302].map((x, i) => (
        <rect key={i} x={x} y={170} width={17} height={86} rx={4} fill="#9a8a68" />
      ))}
      <rect x={46} y={256} width={308} height={15} rx={5} fill="#57492f" />
      <rect x={182} y={204} width={36} height={52} rx={5} fill="#2c2114" stroke={GOLD} strokeWidth={2.5} />
    </>
  );

// Seg-26: gold medal, Asian Games (MG)
const GlyphMedal: React.FC = () =>
  glyphSvg(
    <>
      <path d="M 158 18 L 200 108 L 186 118 L 128 30 Z" fill="#d23b2e" />
      <path d="M 242 18 L 200 108 L 214 118 L 272 30 Z" fill="#f2ede2" />
      <circle cx={200} cy={178} r={76} fill={GOLD} stroke="#a87f14" strokeWidth={5} />
      <circle cx={200} cy={178} r={60} fill="none" stroke="rgba(120,84,10,0.55)" strokeWidth={3} />
      <path d="M 200 140 L 211 166 L 239 167 L 217 184 L 225 211 L 200 196 L 175 211 L 183 184 L 161 167 L 189 166 Z" fill="#a87f14" />
      {[
        { x: 84, y: 96 },
        { x: 316, y: 96 },
        { x: 96, y: 232 },
        { x: 304, y: 232 },
      ].map((s, i) => (
        <path key={i} d={`M ${s.x} ${s.y - 11} L ${s.x + 3} ${s.y - 3} L ${s.x + 11} ${s.y} L ${s.x + 3} ${s.y + 3} L ${s.x} ${s.y + 11} L ${s.x - 3} ${s.y + 3} L ${s.x - 11} ${s.y} L ${s.x - 3} ${s.y - 3} Z`} fill="#FFF3B0" opacity={0.95} />
      ))}
    </>
  );

// --- dark panel shell for object-based scenes --------------------------------------
const PanelShell: React.FC<{ children: React.ReactNode; tint?: string }> = ({
  children,
  tint = "#0a1a2f",
}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 90) * 26;
  const drift2 = Math.cos(frame / 110) * 30;
  return (
    <AbsoluteFill style={{ backgroundColor: "#050b14", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1100px 620px at ${28 + drift / 10}% ${30 + drift2 / 12}%, ${tint} 0%, rgba(5,11,20,0) 70%), radial-gradient(900px 700px at 78% 82%, rgba(255,212,0,0.07) 0%, rgba(5,11,20,0) 65%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.055) 1.5px, transparent 1.6px)",
          backgroundSize: "46px 46px",
          transform: `translate(${drift / 3}px, ${drift2 / 3}px)`,
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

// --- native 1920x1080 overlay components (design identical to the 2K overlays,
//     minus the ScaleCanvas wrapper) ------------------------------------------------
const LT1080: React.FC<{ title: string; kicker: string; dur: number }> = ({
  title,
  kicker,
  dur,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inSpring = spring({ fps, frame, config: { damping: 200, stiffness: 120 }, durationInFrames: 18 });
  const outProgress = interpolate(frame, [dur - 14, dur - 1], [0, 1], CL);
  const translateX = interpolate(inSpring, [0, 1], [-70, 0]) + outProgress * -70;
  const opacity = Math.min(inSpring, 1 - outProgress);
  const barScaleY = interpolate(inSpring, [0, 1], [0, 1]);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 90,
          bottom: 110,
          opacity,
          transform: `translateX(${translateX}px)`,
          display: "flex",
          alignItems: "stretch",
          maxWidth: 1400,
        }}
      >
        <div
          style={{
            width: 14,
            backgroundColor: GOLD,
            transform: `scaleY(${barScaleY})`,
            transformOrigin: "bottom",
            borderRadius: 4,
            boxShadow: "0 4px 18px rgba(0,0,0,0.45)",
          }}
        />
        <div
          style={{
            backgroundColor: "rgba(8,8,12,0.78)",
            padding: "20px 34px 22px 28px",
            borderRadius: "0 14px 14px 0",
            boxShadow: "0 6px 24px rgba(0,0,0,0.45)",
          }}
        >
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: 27,
              letterSpacing: 5,
              color: GOLD,
              textTransform: "uppercase",
              marginBottom: 6,
              textShadow: "0 2px 6px rgba(0,0,0,0.8)",
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 56,
              lineHeight: 1.08,
              color: "#FFFFFF",
              textShadow: "0 3px 10px rgba(0,0,0,0.85)",
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const formatCount = (value: number, token: string): string => {
  const rounded = Math.round(value);
  if (token.includes(".") || rounded >= 10000) {
    return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  return String(rounded);
};
const renderEmphasisText = (text: string, frame: number): string => {
  const match = text.match(/^(\d[\d.]*\+?)(\s[\s\S]*)$/);
  if (!match) return text;
  const token = match[1];
  const rest = match[2];
  const hasPlus = token.endsWith("+");
  const numericPart = token.replace("+", "");
  const target = parseInt(numericPart.replace(/\./g, ""), 10);
  if (isNaN(target) || target <= 0) return text;
  const progress = interpolate(frame, [6, 38], [0, 1], {
    ...CL,
    easing: Easing.out(Easing.cubic),
  });
  const current = formatCount(target * progress, numericPart);
  return `${current}${hasPlus ? "+" : ""}${rest}`;
};
const EM1080: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ fps, frame, config: { damping: 95, stiffness: 210, mass: 0.9 }, durationInFrames: 26 });
  const scale = interpolate(pop, [0, 1], [0.55, 1]);
  const fadeIn = interpolate(frame, [0, 5], [0, 1], CL);
  const fadeOut = interpolate(frame, [dur - 14, dur - 1], [1, 0], CL);
  const opacity = Math.min(fadeIn, fadeOut);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 215 }}>
      <div
        style={{
          opacity,
          transform: `scale(${scale})`,
          backgroundColor: "rgba(5,5,8,0.5)",
          borderRadius: 22,
          padding: "30px 52px 34px",
          maxWidth: 1560,
          boxShadow: "0 10px 34px rgba(0,0,0,0.4)",
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 96,
            lineHeight: 1.12,
            textAlign: "center",
            color: GOLD,
            WebkitTextStroke: "3px #000000",
            textShadow:
              "0 4px 0 rgba(0,0,0,0.9), 0 8px 26px rgba(0,0,0,0.85), 4px 0 0 rgba(0,0,0,0.55), -4px 0 0 rgba(0,0,0,0.55)",
            letterSpacing: 0.5,
          }}
        >
          {renderEmphasisText(text, frame)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const DG1080: React.FC<{ image: string; title: string; dur: number }> = ({ image, title, dur }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 14], [0, 1], CL);
  const fadeOut = interpolate(frame, [dur - 16, dur - 1], [1, 0], CL);
  const opacity = Math.min(fadeIn, fadeOut);
  const zoom = interpolate(frame, [0, dur - 1], [1.0, 1.09], CL);
  const panX = interpolate(frame, [0, dur - 1], [-14, 14], CL);
  const panY = interpolate(frame, [0, dur - 1], [-8, 8], CL);
  const titleIn = interpolate(frame, [8, 26], [0, 1], CL);
  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill style={{ backgroundColor: "rgba(7,8,14,0.94)" }} />
      <AbsoluteFill
        style={{ justifyContent: "center", alignItems: "center", padding: "150px 90px 70px" }}
      >
        <Img
          src={staticFile(image)}
          style={{
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: "contain",
            transform: `scale(${zoom}) translate(${panX}px, ${panY}px)`,
            borderRadius: 12,
            boxShadow: "0 18px 60px rgba(0,0,0,0.65)",
          }}
        />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 52,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: titleIn,
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(8,8,12,0.82)",
            borderBottom: `6px solid ${GOLD}`,
            borderRadius: 12,
            padding: "16px 40px 18px",
          }}
        >
          <span
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 46,
              color: "#FFFFFF",
              textShadow: "0 3px 8px rgba(0,0,0,0.85)",
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// --- regular sentence subtitles ------------------------------------------------------
interface Cue {
  from: number;
  to: number;
  text: string;
}
const CUES = subtitles as Cue[];
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = CUES.find((c) => frame >= c.from && frame < c.to);
  if (!cue) return null;
  const opacity = Math.min(ap(frame, cue.from, cue.from + 4), 1 - ap(frame, cue.to - 4, cue.to));
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 30,
        display: "flex",
        justifyContent: "center",
        opacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 40,
          lineHeight: 1.3,
          textAlign: "center",
          color: "#FFFFFF",
          maxWidth: 1520,
          backgroundColor: "rgba(0,0,0,0.38)",
          borderRadius: 12,
          padding: "8px 26px 11px",
          textShadow:
            "0 2px 0 rgba(0,0,0,0.9), 2px 0 0 rgba(0,0,0,0.75), -2px 0 0 rgba(0,0,0,0.75), 0 0 16px rgba(0,0,0,0.8)",
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};

const Watermark: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 28,
      right: 36,
      fontFamily: FONT,
      fontWeight: 600,
      fontSize: 23,
      letterSpacing: 3,
      color: "rgba(255,255,255,0.52)",
      textShadow: "0 2px 6px rgba(0,0,0,0.65)",
      pointerEvents: "none",
    }}
  >
    KISAH SEJARAH DUNIA
  </div>
);

// ===========================================================================
// SCENES 1–4 (map scenes adapted from the approved Short scenes, landscape)
// ===========================================================================

// --- Seg-01: Run ⇄ Manhattan (865f) -------------------------------------------
const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: 0.83, cy: 0.51, dispW: 3400 }],
    [150, { cx: 0.857, cy: 0.5235, dispW: 9000 }],
    [480, { cx: 0.859, cy: 0.5245, dispW: 9800 }],
    [660, { cx: 1.1, cy: 0.4, dispW: 6800 }],
    [790, { cx: MAN_E.fx, cy: MAN_E.fy, dispW: 5600 }],
    [865, { cx: MAN_E.fx, cy: MAN_E.fy, dispW: 6100 }],
  ]);
  const pinRunPop = usePop(70) * (1 - ap(frame, 268, 292));
  const pinManPop = usePop(688);
  const satOpacity = ap(frame, 782, 818);
  const satZoom = interpolate(frame, [782, 865], [1.04, 1.16], CL);
  return (
    <AbsoluteFill>
      <WorldMapL cam={cam}>
        <GlowL pt={RUN} cam={cam} w={430} h={280} opacity={ap(frame, 55, 95) * (1 - ap(frame, 268, 292))} />
        <PinL pt={RUN} cam={cam} label="Pulau Run" sub="Kepulauan Banda, Maluku" pop={pinRunPop} />
        <RouteL p0={RUN} c={{ fx: 1.0774, fy: 0.2 }} p1={MAN_E} cam={cam} start={490} dur={150} />
        <PinL pt={MAN_E} cam={cam} label="Manhattan" sub="New York, Amerika" pop={pinManPop} labelBelow />
      </WorldMapL>
      {/* Closing: NASA ASTER satellite image of Run itself */}
      <AbsoluteFill style={{ opacity: satOpacity, overflow: "hidden" }}>
        <Img
          src={staticFile("short/map-run.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${satZoom})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "39%",
            top: "30%",
            width: 500,
            height: 320,
            borderRadius: "50%",
            border: "5px solid rgba(255,212,0,0.95)",
            boxShadow: "0 0 44px rgba(255,212,0,0.55), inset 0 0 44px rgba(255,212,0,0.28)",
            transform: `scale(${1 + 0.045 * Math.sin(frame / 5)})`,
          }}
        />
      </AbsoluteFill>
      <Sequence from={695} durationInFrames={130} layout="none">
        <MgCard
          caption="Peta Manhattan tahun 1660 — Rencana Castello"
          dur={130}
          width={520}
          height={372}
          style={{ left: 64, top: 108 }}
          bg="linear-gradient(135deg, #e6d3a3 0%, #d3b878 55%, #c2a35e 100%)"
        >
          <GlyphCastello />
        </MgCard>
      </Sequence>
      <Chip pop={ap(frame, 812, 832)} style={{ left: 90, bottom: 196 }}>
        Pulau Run — pulau pala mungil di ujung timur Nusantara
      </Chip>
    </AbsoluteFill>
  );
};

// --- Seg-02: Sriwijaya (1068f) --------------------------------------------------
const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: 0.8, cy: 0.5, dispW: 4200 }],
    [300, { cx: PALEMBANG.fx, cy: PALEMBANG.fy, dispW: 5600 }],
    [700, { cx: 0.783, cy: 0.493, dispW: 6800 }],
    [1068, { cx: 0.79, cy: 0.5, dispW: 5200 }],
  ]);
  const pinPalPop = usePop(90);
  const pinMalPop = usePop(500);
  const palDim = 1 - 0.5 * ap(frame, 470, 560);
  return (
    <WorldMapL cam={cam}>
      <GlowL pt={PALEMBANG} cam={cam} w={520} h={330} opacity={ap(frame, 40, 85) * palDim} />
      <GlowL pt={MALAKA_MID} cam={cam} w={760} h={300} opacity={0.55 * ap(frame, 545, 620)} />
      <RouteL p0={PALEMBANG} c={{ fx: 0.772, fy: 0.478 }} p1={MALAKA_NW} cam={cam} start={120} dur={140} />
      <RouteL p0={PALEMBANG} c={{ fx: 0.745, fy: 0.475 }} p1={INDIA} cam={cam} start={230} dur={140} />
      <RouteL p0={PALEMBANG} c={{ fx: 0.808, fy: 0.533 }} p1={JAVA_SEA} cam={cam} start={340} dur={140} />
      <RouteL p0={PALEMBANG} c={{ fx: 0.815, fy: 0.45 }} p1={CHINA} cam={cam} start={450} dur={140} />
      <PinL pt={PALEMBANG} cam={cam} label="Palembang" sub="Pusat Kerajaan Sriwijaya" pop={pinPalPop} labelBelow />
      <PinL pt={MALAKA_MID} cam={cam} label="Selat Malaka" sub="jalur wajib India ⇄ Tiongkok" pop={pinMalPop} />
      <Chip pop={ap(frame, 795, 820)} style={{ left: 90, bottom: 196 }}>
        1.000+ biksu Buddha belajar di Sriwijaya — tercatat oleh I-Tsing
      </Chip>
    </WorldMapL>
  );
};

// --- Seg-03: Yupa (990f) ---------------------------------------------------------
const YupaPanelL: React.FC = () => {
  const frame = useCurrentFrame();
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
  const opacity = ap(frame, 430, 462) * (1 - ap(frame, 788, 814));
  const sway = Math.sin(frame / 26) * 0.7;
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 110,
        top: 120,
        width: 340,
        opacity,
        transform: `rotate(${sway}deg)`,
        transformOrigin: "bottom center",
      }}
    >
      <svg width="340" height="510" viewBox="0 0 400 600">
        <defs>
          <linearGradient id="stoneL" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9a8871" />
            <stop offset="55%" stopColor="#77694f" />
            <stop offset="100%" stopColor="#57492f" />
          </linearGradient>
        </defs>
        <path
          d="M 52 560 L 52 190 Q 52 60 200 34 Q 348 60 348 190 L 348 560 Z"
          fill="url(#stoneL)"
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
          <path key={i} d={d} fill="none" stroke="rgba(28,19,7,0.6)" strokeWidth={5} strokeLinecap="round" />
        ))}
        <rect x={30} y={548} width={340} height={30} rx={8} fill="#453723" />
        <rect x={16} y={574} width={368} height={20} rx={8} fill="#382c19" />
      </svg>
      <div
        style={{
          marginTop: 12,
          backgroundColor: "rgba(6,10,16,0.9)",
          borderLeft: `7px solid ${GOLD}`,
          borderRadius: 10,
          padding: "10px 18px 12px 16px",
          boxShadow: "0 8px 26px rgba(0,0,0,0.5)",
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: "#FFFFFF" }}>7 YUPA</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 21, color: GOLD, marginTop: 2 }}>
          tiang batu bertulis huruf Pallawa
        </div>
      </div>
    </div>
  );
};

const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: INDO.fx, cy: INDO.fy, dispW: 3400 }],
    [240, { cx: KUTAI.fx, cy: KUTAI.fy, dispW: 11500 }],
    [990, { cx: 0.826, cy: 0.502, dispW: 12800 }],
  ]);
  const pinPop = usePop(310);
  return (
    <WorldMapL cam={cam}>
      <RouteL
        p0={MAHAKAM_MOUTH}
        c={{ fx: 0.83, fy: 0.504 }}
        p1={KUTAI}
        cam={cam}
        start={260}
        dur={160}
        color="#4FC3F7"
        width={4}
      />
      <GlowL pt={KUTAI} cam={cam} w={440} h={290} opacity={ap(frame, 275, 320)} />
      <PinL pt={KUTAI} cam={cam} label="Kutai" sub="tepi Sungai Mahakam, Kalimantan Timur" pop={pinPop} />
      <YupaPanelL />
      <Sequence from={825} durationInFrames={140} layout="none">
        <MgCard
          caption="Prasasti Yupa Kutai"
          dur={140}
          width={520}
          height={300}
          style={{ right: 70, top: 118 }}
          bg="radial-gradient(420px 260px at 50% 38%, #2c4258 0%, #12222f 75%)"
        >
          <GlyphYupa />
        </MgCard>
      </Sequence>
    </WorldMapL>
  );
};

// --- Seg-04: Kutai (904f) ---------------------------------------------------------
const CowSilhouetteL: React.FC = () => (
  <svg width="188" height="124" viewBox="0 0 230 150">
    <g fill="#EDE6D6">
      <path d="M46 40 q-16 28 -9 56 l7 0 q-5 -26 8 -48 Z" fill="#EDE6D6" />
      <ellipse cx={108} cy={60} rx={64} ry={27} />
      <path d="M158 40 L188 34 L200 50 L194 76 L174 84 L160 68 Z" />
      <path d="M164 38 q-8 -12 -18 -13 q8 6 10 15 Z" />
      <path d="M186 33 q0 -13 8 -19 q-2 10 -1 19 Z" />
      <ellipse cx={166} cy={52} rx={10} ry={5} transform="rotate(28 166 52)" />
      <rect x={58} y={78} width={10} height={38} rx={4} />
      <rect x={80} y={80} width={10} height={36} rx={4} />
      <rect x={126} y={80} width={10} height={36} rx={4} />
      <rect x={148} y={78} width={10} height={38} rx={4} />
      <ellipse cx={126} cy={86} rx={13} ry={7} />
    </g>
    <circle cx={184} cy={56} r={3.4} fill="#101418" />
  </svg>
);

const CowCard: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ fps, frame, config: { damping: 120, stiffness: 160 }, durationInFrames: 20 });
  const count = Math.round(interpolate(frame, [16, 108], [0, 20000], { ...CL, easing: Easing.out(Easing.cubic) }));
  const formatted = String(count).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const opacity = Math.min(Math.max(0, pop), interpolate(frame, [dur - 16, dur - 1], [1, 0], CL));
  return (
    <div
      style={{
        position: "absolute",
        right: 90,
        top: 290,
        opacity,
        transform: `scale(${interpolate(pop, [0, 1], [0.75, 1])})`,
        transformOrigin: "right center",
        display: "flex",
        alignItems: "center",
        gap: 24,
        backgroundColor: "rgba(6,10,16,0.9)",
        borderLeft: `7px solid ${GOLD}`,
        borderRadius: 14,
        padding: "20px 30px 20px 22px",
        boxShadow: "0 12px 36px rgba(0,0,0,0.55)",
      }}
    >
      <CowSilhouetteL />
      <div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 66, color: GOLD, lineHeight: 1 }}>
          {formatted}
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#FFFFFF", marginTop: 6 }}>
          EKOR SAPI
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 21, color: "rgba(255,255,255,0.75)", marginTop: 4 }}>
          sedekah Raja Mulawarman — tercatat di Yupa
        </div>
      </div>
    </div>
  );
};

const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: KUTAI.fx, cy: KUTAI.fy, dispW: 12000 }],
    [500, { cx: 0.824, cy: 0.501, dispW: 10600 }],
    [904, { cx: INDO.fx, cy: INDO.fy, dispW: 3600 }],
  ]);
  const pinPop = usePop(60);
  return (
    <WorldMapL cam={cam}>
      <RouteL
        p0={MAHAKAM_MOUTH}
        c={{ fx: 0.83, fy: 0.504 }}
        p1={KUTAI}
        cam={cam}
        start={40}
        dur={140}
        color="#4FC3F7"
        width={4}
        baseOpacity={0.18}
      />
      <GlowL pt={KUTAI} cam={cam} w={440} h={290} opacity={ap(frame, 30, 70) * (1 - ap(frame, 700, 780))} />
      <PinL
        pt={KUTAI}
        cam={cam}
        label="Kerajaan Kutai"
        sub="kerajaan Hindu tertua di Indonesia"
        pop={pinPop * (1 - ap(frame, 700, 780))}
      />
      <Chip pop={ap(frame, 128, 150)} style={{ left: 90, top: 118 }}>
        Abad ke-4 — di hutan Kalimantan yang lebat
      </Chip>
      <Sequence from={300} durationInFrames={400} layout="none">
        <CowCard dur={400} />
      </Sequence>
    </WorldMapL>
  );
};

// ===========================================================================
// SCENES 5–10
// ===========================================================================

// --- Seg-05: Borobudur (1038f) — SVG temple assembling tier by tier --------------
const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: BOROBUDUR.fx, cy: BOROBUDUR.fy, dispW: 6200 }],
    [1038, { cx: BOROBUDUR.fx, cy: BOROBUDUR.fy, dispW: 7100 }],
  ]);
  const tiers = [760, 662, 574, 496, 428, 368];
  return (
    <AbsoluteFill>
      <WorldMapL cam={cam} brightness={0.42} />
      <AbsoluteFill style={{ backgroundColor: "rgba(4,8,16,0.5)" }} />
      {/* Temple, left-center */}
      <div style={{ position: "absolute", left: 90, top: 210, width: 940, height: 620 }}>
        <svg width="940" height="620" viewBox="0 0 940 620">
          {tiers.map((w, i) => {
            const p = ap(frame, 60 + i * 46, 96 + i * 46);
            const y = 520 - i * 40;
            return (
              <g key={i} opacity={p}>
                <rect
                  x={470 - w / 2}
                  y={y - 38}
                  width={w}
                  height={38}
                  rx={5}
                  fill={i % 2 ? "#5d5142" : "#6d604c"}
                  stroke="rgba(0,0,0,0.5)"
                  strokeWidth={2}
                />
                {Array.from({ length: Math.floor(w / 64) }).map((_, j) => (
                  <rect
                    key={j}
                    x={470 - w / 2 + 18 + j * 64}
                    y={y - 30}
                    width={30}
                    height={20}
                    rx={3}
                    fill="rgba(20,14,6,0.5)"
                  />
                ))}
              </g>
            );
          })}
          {[300, 238, 182].map((w, i) => {
            const p = ap(frame, 340 + i * 46, 376 + i * 46);
            const y = 520 - 6 * 40 - i * 34;
            return (
              <g key={i} opacity={p}>
                <ellipse cx={470} cy={y} rx={w / 2} ry={20} fill="#77694f" stroke="rgba(0,0,0,0.5)" strokeWidth={2} />
                {Array.from({ length: Math.floor(w / 52) }).map((_, j) => (
                  <path
                    key={j}
                    d={`M ${470 - w / 2 + 16 + j * 52} ${y - 2} q 10 -20 20 0 Z`}
                    fill="#57492f"
                    stroke="rgba(0,0,0,0.45)"
                    strokeWidth={1.5}
                  />
                ))}
              </g>
            );
          })}
          <g opacity={ap(frame, 486, 522)}>
            <path d="M 428 176 Q 470 96 512 176 Z" fill="#867552" stroke="rgba(0,0,0,0.5)" strokeWidth={2} />
            <rect x={414} y={176} width={112} height={14} rx={4} fill="#57492f" />
          </g>
          <rect x={60} y={522} width={820} height={10} rx={5} fill="rgba(0,0,0,0.55)" />
        </svg>
        <div
          style={{
            textAlign: "center",
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 34,
            color: "#FFFFFF",
            textShadow: "0 3px 10px rgba(0,0,0,0.9)",
            opacity: ap(frame, 520, 555),
          }}
        >
          BOROBUDUR — CANDI BUDDHA TERBESAR DI DUNIA
        </div>
      </div>
      <Chip pop={ap(frame, 545, 570)} style={{ right: 90, top: 150 }}>
        9 tingkat raksasa dari jutaan balok batu vulkanik
      </Chip>
      <Chip pop={ap(frame, 645, 670)} style={{ right: 90, top: 238 }}>
        disusun tanpa semen sama sekali
      </Chip>
      <Chip pop={ap(frame, 745, 770)} style={{ right: 90, top: 326 }}>
        tanpa derek · tanpa mesin · tanpa baja
      </Chip>
      <Sequence from={760} durationInFrames={180} layout="none">
        <MgCard
          caption="Relief kapal di dinding Borobudur"
          dur={180}
          width={500}
          height={330}
          style={{ right: 70, top: 470 }}
          bg="linear-gradient(150deg, #4c4132 0%, #37291a 60%, #2a1f12 100%)"
        >
          <GlyphReliefShip />
        </MgCard>
      </Sequence>
    </AbsoluteFill>
  );
};

// --- Seg-06: Majapahit (1041f) — gold extent grows over the archipelago -----------
const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: 0.808, cy: 0.542, dispW: 5200 }],
    [300, { cx: TROWULAN.fx, cy: TROWULAN.fy, dispW: 7500 }],
    [1041, { cx: 0.812, cy: 0.54, dispW: 6600 }],
  ]);
  const pinPop = usePop(120);
  const c = projectL(TROWULAN.fx, TROWULAN.fy, cam);
  const ew = interpolate(frame, [400, 830], [240, 2500], easeIO);
  const eOpacity = 0.8 * ap(frame, 400, 450) * (1 - ap(frame, 900, 990));
  const quotePop = ap(frame, 600, 628);
  return (
    <WorldMapL cam={cam}>
      <div
        style={{
          position: "absolute",
          left: c.x - ew / 2,
          top: c.y - (ew * 0.42) / 2,
          width: ew,
          height: ew * 0.42,
          borderRadius: "50%",
          border: "5px solid rgba(255,212,0,0.9)",
          background:
            "radial-gradient(ellipse, rgba(255,212,0,0.20) 0%, rgba(255,212,0,0.03) 70%)",
          boxShadow: "0 0 60px rgba(255,212,0,0.35)",
          opacity: eOpacity,
        }}
      />
      <PinL pt={TROWULAN} cam={cam} label="Trowulan" sub="ibu kota Majapahit, Jawa Timur" pop={pinPop} />
      {quotePop > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 190,
            display: "flex",
            justifyContent: "center",
            opacity: quotePop,
          }}
        >
          <div
            style={{
              maxWidth: 1180,
              backgroundColor: "rgba(6,10,16,0.9)",
              borderBottom: `6px solid ${GOLD}`,
              borderRadius: 14,
              padding: "22px 38px 24px",
              textAlign: "center",
              boxShadow: "0 14px 44px rgba(0,0,0,0.55)",
            }}
          >
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 37, color: "#FFFFFF", lineHeight: 1.3 }}>
              “Tidak akan menikmati kesenangan sebelum seluruh Nusantara bersatu.”
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: GOLD, marginTop: 10, letterSpacing: 2 }}>
              SUMPAH PALAPA — GAJAH MADA
            </div>
          </div>
        </div>
      ) : null}
    </WorldMapL>
  );
};

// --- Seg-07: Negarakertagama (1041f) — manuscript panel -----------------------------
const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: 0.812, cy: 0.542, dispW: 6000 }],
    [1041, { cx: 0.812, cy: 0.542, dispW: 6650 }],
  ]);
  const lines = Array.from({ length: 9 });
  return (
    <AbsoluteFill>
      <WorldMapL cam={cam} brightness={0.38} />
      <AbsoluteFill style={{ backgroundColor: "rgba(4,8,16,0.45)" }} />
      {/* Manuscript card */}
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 170,
          width: 700,
          backgroundColor: "rgba(24,18,10,0.92)",
          border: "3px solid rgba(255,212,0,0.5)",
          borderRadius: 16,
          padding: "30px 38px 34px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
          opacity: ap(frame, 50, 85),
          transform: `rotate(-1deg) translateY(${interpolate(ap(frame, 50, 85), [0, 1], [26, 0])}px)`,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: GOLD, letterSpacing: 2 }}>
          NEGARAKERTAGAMA
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 23, color: "rgba(255,255,255,0.8)", marginTop: 6 }}>
          naskah lontar berbahasa Jawa Kuno
        </div>
        <svg width="620" height="330" style={{ marginTop: 22 }}>
          {lines.map((_, i) => {
            const p = ap(frame, 130 + i * 42, 168 + i * 42);
            let d = `M 8 ${18 + i * 36}`;
            for (let g = 0; g < 8; g++) d += ` q 12 -15 24 0 t 24 0`;
            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="rgba(240,225,190,0.85)"
                strokeWidth={4.5}
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={100}
                strokeDashoffset={100 * (1 - p)}
              />
            );
          })}
          <circle cx={560} cy={290} r={30} fill="none" stroke={GOLD} strokeWidth={4} opacity={ap(frame, 540, 575)} />
          <circle cx={560} cy={290} r={12} fill={GOLD} opacity={ap(frame, 540, 575)} />
        </svg>
      </div>
      <Chip pop={ap(frame, 420, 445)} style={{ left: 120, bottom: 210 }}>
        ditulis Mpu Prapanca · tahun 1365
      </Chip>
      <Chip pop={ap(frame, 815, 840)} style={{ left: 120, bottom: 128 }} fontSize={24}>
        tanpa naskah ini, kisah Majapahit hilang ditelan waktu
      </Chip>
      <Sequence from={560} durationInFrames={200} layout="none">
        <MgCard
          caption="Naskah Negarakertagama"
          dur={200}
          width={430}
          height={352}
          style={{ right: 90, top: 170 }}
          bg="radial-gradient(400px 300px at 50% 40%, #33270f 0%, #1c1408 78%)"
        >
          <GlyphLontar />
        </MgCard>
      </Sequence>
    </AbsoluteFill>
  );
};

// --- Seg-08: Pelaut Bugis & Makassar (960f) — the long sail to Australia -------------
const Scene08: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: MAKASSAR.fx, cy: MAKASSAR.fy, dispW: 5200 }],
    [250, { cx: 0.845, cy: 0.545, dispW: 4600 }],
    [700, { cx: AUS_N.fx, cy: AUS_N.fy, dispW: 5600 }],
    [960, { cx: 0.848, cy: 0.548, dispW: 4800 }],
  ]);
  const pinMakPop = usePop(60);
  const pinAusPop = usePop(570);
  const stars = Array.from({ length: 42 }).map((_, i) => ({
    x: (Math.sin(i * 127.1) * 0.5 + 0.5) * 1860 + 30,
    y: (Math.sin(i * 311.7) * 0.5 + 0.5) * 400 + 20,
    r: 1.6 + ((i * 7) % 3),
    ph: i * 0.7,
  }));
  return (
    <WorldMapL cam={cam}>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        {stars.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#FFFFFF"
            opacity={0.25 + 0.35 * (0.5 + 0.5 * Math.sin(frame / 7 + s.ph))}
          />
        ))}
      </svg>
      <RouteL p0={MAKASSAR} c={{ fx: 0.855, fy: 0.556 }} p1={AUS_N} cam={cam} start={200} dur={300} />
      <RouteL
        p0={MAKASSAR}
        c={{ fx: 0.848, fy: 0.548 }}
        p1={{ fx: 0.856, fy: 0.562 }}
        cam={cam}
        start={430}
        dur={280}
        baseOpacity={0.18}
      />
      <PinL pt={MAKASSAR} cam={cam} label="Makassar" sub="pelaut Bugis & Makassar, Sulawesi" pop={pinMakPop} />
      <PinL
        pt={AUS_N}
        cam={cam}
        label="Pantai Utara Australia"
        sub="mencari teripang — jauh sebelum Eropa tiba"
        pop={pinAusPop}
        labelBelow
      />
      <Sequence from={630} durationInFrames={170} layout="none">
        <MgCard
          caption="Kapal layar Mandar — Pelari, Sulawesi"
          dur={170}
          width={520}
          height={352}
          style={{ left: 70, top: 110 }}
          bg="linear-gradient(160deg, #173d5c 0%, #0d2740 60%, #081a2e 100%)"
        >
          <GlyphPelari />
        </MgCard>
      </Sequence>
    </WorldMapL>
  );
};

// --- Seg-09: Pinisi (1029f) — SVG ship drawing itself --------------------------------
const Scene09: React.FC = () => {
  const frame = useCurrentFrame();
  const hullP = ap(frame, 60, 300);
  const sailP = ap(frame, 420, 600);
  const waveOff = (frame * 2.2) % 240;
  return (
    <PanelShell tint="#0a2438">
      <svg width={1100} height={640} style={{ position: "absolute", left: 410, top: 130 }} viewBox="0 0 1100 640">
        {/* sails */}
        <g opacity={sailP}>
          <path d="M 420 120 L 420 430 L 660 430 Z" fill="rgba(240,235,220,0.92)" stroke="rgba(0,0,0,0.35)" strokeWidth={3} />
          <path d="M 700 180 L 700 430 L 905 430 Z" fill="rgba(225,218,200,0.88)" stroke="rgba(0,0,0,0.35)" strokeWidth={3} />
          <path d="M 420 150 L 250 430 L 420 430 Z" fill="rgba(210,203,185,0.8)" stroke="rgba(0,0,0,0.3)" strokeWidth={3} />
        </g>
        {/* masts + rigging */}
        <g stroke="#8a6f47" strokeWidth={9} strokeLinecap="round" opacity={ap(frame, 300, 360)}>
          <line x1={420} y1={110} x2={420} y2={445} />
          <line x1={700} y1={170} x2={700} y2={445} />
        </g>
        <g stroke="rgba(230,225,210,0.5)" strokeWidth={2.5} opacity={ap(frame, 590, 680)}>
          <line x1={420} y1={115} x2={905} y2={430} />
          <line x1={700} y1={175} x2={160} y2={430} />
          <line x1={420} y1={115} x2={700} y2={175} />
        </g>
        <path d="M 420 108 l 44 10 l -44 10 Z" fill={GOLD} opacity={ap(frame, 360, 400)} />
        {/* hull */}
        <path
          d="M 130 440 Q 550 540 970 440 L 895 520 Q 550 585 225 520 Z"
          fill="none"
          stroke="#2c1f10"
          strokeWidth={4}
          pathLength={1000}
          strokeDasharray={1000}
          strokeDashoffset={1000 * (1 - hullP)}
        />
        <path
          d="M 130 440 Q 550 540 970 440 L 895 520 Q 550 585 225 520 Z"
          fill="#4a341f"
          opacity={ap(frame, 280, 380)}
        />
        <path d="M 130 440 Q 90 400 70 350 Q 120 380 150 425 Z" fill="#4a341f" opacity={ap(frame, 280, 380)} />
        <path d="M 970 440 Q 1015 405 1030 360 Q 985 385 955 428 Z" fill="#4a341f" opacity={ap(frame, 280, 380)} />
        {/* waves */}
        {[0, 1].map((row) => (
          <path
            key={row}
            d={`M ${-240 + waveOff - row * 120} ${580 + row * 30} q 60 -22 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0`}
            fill="none"
            stroke={row ? "rgba(79,195,247,0.35)" : "rgba(79,195,247,0.6)"}
            strokeWidth={5}
            strokeLinecap="round"
          />
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 66,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 44,
          color: "#FFFFFF",
          textShadow: "0 3px 12px rgba(0,0,0,0.8)",
          opacity: ap(frame, 90, 120),
        }}
      >
        PINISI — KAPAL LEGENDARIS NUSANTARA
      </div>
      <Chip pop={ap(frame, 148, 172)} style={{ left: 80, top: 150 }}>
        dibangun di Bulukumba, Sulawesi Selatan
      </Chip>
      <Chip pop={ap(frame, 640, 665)} style={{ left: 80, bottom: 150 }} fontSize={24}>
        tanpa gambar teknik — setiap lengkung lambung dihafal turun-temurun
      </Chip>
      <Chip pop={ap(frame, 800, 828)} style={{ right: 80, top: 150 }} accent="#4FC3F7">
        UNESCO — Warisan Budaya Takbenda Dunia
      </Chip>
      <Sequence from={690} durationInFrames={180} layout="none">
        <MgCard
          caption="Pembangunan pinisi di Sulawesi Selatan"
          dur={180}
          width={500}
          height={300}
          style={{ right: 70, top: 250 }}
          bg="linear-gradient(150deg, #3a2c17 0%, #241a0d 65%, #170f06 100%)"
        >
          <GlyphPinisiBuild />
        </MgCard>
      </Sequence>
    </PanelShell>
  );
};

// --- Seg-10: Sunda Kelapa → Jakarta (967f) ----------------------------------------------
const Scene10: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: JAKARTA.fx, cy: JAKARTA.fy, dispW: 7000 }],
    [967, { cx: JAKARTA.fx, cy: JAKARTA.fy, dispW: 9200 }],
  ]);
  const pinPop = usePop(80);
  const steps = [
    { label: "Sunda Kelapa", at: 150 },
    { label: "Jayakarta · 1527", at: 450 },
    { label: "Jakarta — ibu kota Indonesia", at: 710 },
  ];
  const shipAt = (dx: number, dy: number, i: number) => {
    const p = projectL(JAKARTA.fx + dx, JAKARTA.fy + dy, cam);
    return { left: p.x - 45, top: p.y - 30 + Math.sin(frame / 16 + i * 2) * 5 };
  };
  return (
    <WorldMapL cam={cam}>
      <PinL pt={JAKARTA} cam={cam} label="Sunda Kelapa" sub="pelabuhan Kerajaan Pajajaran" pop={pinPop} labelBelow />
      {[[-0.011, -0.008], [0.002, -0.011], [0.014, -0.007]].map(([dx, dy], i) => {
        const pos = shipAt(dx, dy, i);
        return (
          <svg key={i} width={90} height={64} style={{ position: "absolute", ...pos, opacity: ap(frame, 200 + i * 60, 240 + i * 60) }}>
            <path d="M 45 6 L 45 38 L 72 38 Z" fill="rgba(240,235,220,0.9)" />
            <path d="M 45 14 L 22 38 L 45 38 Z" fill="rgba(215,208,190,0.85)" />
            <path d="M 12 42 Q 45 52 78 42 L 70 54 Q 45 60 20 54 Z" fill="#4a341f" />
          </svg>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 118,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 18,
        }}
      >
        {steps.map((s, i) => (
          <React.Fragment key={i}>
            {i > 0 ? (
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: GOLD, opacity: ap(frame, s.at - 32, s.at - 8) }}>
                →
              </div>
            ) : null}
            <div
              style={{
                opacity: ap(frame, s.at, s.at + 24),
                transform: `scale(${interpolate(ap(frame, s.at, s.at + 24), [0, 1], [0.8, 1])})`,
                backgroundColor: "rgba(6,10,16,0.88)",
                borderBottom: `5px solid ${GOLD}`,
                borderRadius: 10,
                padding: "12px 24px 14px",
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 30,
                color: "#FFFFFF",
                boxShadow: "0 8px 26px rgba(0,0,0,0.5)",
              }}
            >
              {s.label}
            </div>
          </React.Fragment>
        ))}
      </div>
    </WorldMapL>
  );
};

// ===========================================================================
// SCENES 11–16
// ===========================================================================

// --- Seg-11: Pala, Emas dari Maluku (922f) — the "you are the trader" scenario ------
const Scene11: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: RUN.fx, cy: RUN.fy, dispW: 10000 }],
    [180, { cx: RUN.fx, cy: RUN.fy, dispW: 10600 }],
    [420, { cx: 0.68, cy: 0.42, dispW: 2700 }],
    [922, { cx: 0.66, cy: 0.41, dispW: 2950 }],
  ]);
  const pinPop = usePop(40);
  return (
    <WorldMapL cam={cam}>
      <GlowL pt={RUN} cam={cam} w={430} h={280} opacity={ap(frame, 25, 60) * (1 - ap(frame, 400, 470))} />
      <PinL pt={RUN} cam={cam} label="Kepulauan Banda" sub="satu-satunya rumah pala dunia" pop={pinPop * (1 - ap(frame, 400, 470))} />
      <RouteL p0={RUN} c={{ fx: 0.6, fy: 0.27 }} p1={LISBON} cam={cam} start={445} dur={260} />
      <Chip pop={ap(frame, 728, 752)} style={{ left: 90, bottom: 200 }}>
        di Eropa, harga pala puluhan kali lipat harga belinya
      </Chip>
      <Chip pop={ap(frame, 800, 824)} style={{ left: 90, bottom: 128 }} accent="#FF8A3D">
        satu muatan penuh = kaya seumur hidup
      </Chip>
      <Sequence from={55} durationInFrames={115} layout="none">
        <MgCard
          caption="Pala — hanya tumbuh di Kepulauan Banda"
          dur={115}
          width={400}
          height={520}
          style={{ right: 70, top: 104 }}
          bg="radial-gradient(360px 460px at 50% 42%, #2e4a26 0%, #16260f 78%)"
        >
          <GlyphNutmeg />
        </MgCard>
      </Sequence>
    </WorldMapL>
  );
};

// --- Seg-12: Ternate vs Tidore (890f) -------------------------------------------------
// At Blue Marble resolution the two islands are sub-pixel apart, so the rival
// markers are stylised offsets west/east of the true point (standard MG practice).
const Scene12: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: 0.8539, cy: 0.496, dispW: 15000 }],
    [890, { cx: 0.8539, cy: 0.4965, dispW: 17800 }],
  ]);
  const TER_V: Pt = { fx: 0.8455, fy: 0.4905 };
  const TID_V: Pt = { fx: 0.862, fy: 0.502 };
  const pulseT = 0.55 + 0.35 * Math.sin(frame / 9);
  const pulseD = 0.55 + 0.35 * Math.sin(frame / 9 + Math.PI);
  const pinT = usePop(90);
  const pinD = usePop(155);
  const vsPop = usePop(400, 24);
  return (
    <WorldMapL cam={cam}>
      <GlowL pt={TER_V} cam={cam} w={430} h={430} opacity={pulseT * ap(frame, 55, 95)} color="#FF8A3D" />
      <GlowL pt={TID_V} cam={cam} w={430} h={430} opacity={pulseD * ap(frame, 55, 95)} color="#4FC3F7" />
      <PinL pt={TER_V} cam={cam} label="Ternate" sub="sekutu Portugis" pop={pinT} color="#FF8A3D" />
      <PinL pt={TID_V} cam={cam} label="Tidore" sub="sekutu Belanda" pop={pinD} color="#4FC3F7" labelBelow />
      {vsPop > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 960 - 58,
            top: 388,
            width: 116,
            height: 116,
            borderRadius: "50%",
            backgroundColor: "rgba(6,10,16,0.92)",
            border: `5px solid ${GOLD}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 44,
            color: GOLD,
            opacity: vsPop,
            transform: `scale(${interpolate(vsPop, [0, 1], [0.5, 1])})`,
            boxShadow: "0 14px 44px rgba(0,0,0,0.6)",
          }}
        >
          VS
        </div>
      ) : null}
      <Chip pop={ap(frame, 238, 262)} style={{ left: 90, top: 118 }}>
        dua kerajaan kecil — pemain kelas dunia
      </Chip>
      <Sequence from={480} durationInFrames={180} layout="none">
        <MgCard
          caption="Cengkeh Maluku — harganya menyaingi emas"
          dur={180}
          width={520}
          height={300}
          style={{ right: 70, top: 118 }}
          bg="radial-gradient(420px 260px at 50% 42%, #2c4423 0%, #131f0e 78%)"
        >
          <GlyphClove />
        </MgCard>
      </Sequence>
    </WorldMapL>
  );
};

// --- Seg-13: Sultan Agung vs Batavia (986f) — two attack waves -------------------------
const Scene13: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: 0.807, cy: 0.54, dispW: 4800 }],
    [400, { cx: 0.802, cy: 0.539, dispW: 8200 }],
    [986, { cx: JAKARTA.fx, cy: JAKARTA.fy, dispW: 10800 }],
  ]);
  const pinMatPop = usePop(60);
  const pinBatPop = usePop(210);
  const fort = projectL(JAKARTA.fx, JAKARTA.fy, cam);
  return (
    <WorldMapL cam={cam}>
      <RouteL p0={YOGYA} c={{ fx: 0.795, fy: 0.528 }} p1={JAKARTA} cam={cam} start={260} dur={220} />
      <RouteL p0={YOGYA} c={{ fx: 0.799, fy: 0.524 }} p1={JAKARTA} cam={cam} start={560} dur={220} color="#FF8A3D" baseOpacity={0.15} />
      {/* VOC fort icon at Batavia */}
      <svg
        width={110}
        height={92}
        style={{ position: "absolute", left: fort.x - 172, top: fort.y - 48, opacity: ap(frame, 195, 225) }}
      >
        <rect x={18} y={34} width={74} height={52} fill="#3a3f4a" stroke="rgba(0,0,0,0.6)" strokeWidth={3} />
        <rect x={8} y={18} width={22} height={68} fill="#454b58" stroke="rgba(0,0,0,0.6)" strokeWidth={3} />
        <rect x={80} y={18} width={22} height={68} fill="#454b58" stroke="rgba(0,0,0,0.6)" strokeWidth={3} />
        <path d="M 55 4 l 26 8 l -26 8 Z" fill="#d23b2e" />
        <rect x={52} y={4} width={4} height={30} fill="#222" />
      </svg>
      <PinL pt={YOGYA} cam={cam} label="Mataram" sub="kerajaan Sultan Agung" pop={pinMatPop} labelBelow />
      <PinL pt={JAKARTA} cam={cam} label="Batavia" sub="markas VOC" pop={pinBatPop} />
      <Chip pop={ap(frame, 498, 522) * (1 - ap(frame, 788, 812))} style={{ left: 90, top: 118 }}>
        serangan pertama · 1628
      </Chip>
      <Chip pop={ap(frame, 808, 832)} style={{ left: 90, top: 118 }} accent="#FF8A3D">
        serangan kedua · 1629
      </Chip>
    </WorldMapL>
  );
};

// --- Seg-14: Perang Jawa Diponegoro (1024f) — guerrilla trails ---------------------------
const Scene14: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: MAGELANG.fx, cy: MAGELANG.fy, dispW: 9200 }],
    [1024, { cx: MAGELANG.fx, cy: MAGELANG.fy, dispW: 10300 }],
  ]);
  const pinPop = usePop(80);
  return (
    <WorldMapL cam={cam}>
      <RouteL p0={{ fx: 0.792, fy: 0.533 }} c={{ fx: 0.8, fy: 0.5235 }} p1={{ fx: 0.812, fy: 0.534 }} cam={cam} start={200} dur={120} />
      <RouteL p0={{ fx: 0.812, fy: 0.534 }} c={{ fx: 0.8185, fy: 0.547 }} p1={{ fx: 0.803, fy: 0.5525 }} cam={cam} start={470} dur={120} color="#FF8A3D" />
      <RouteL p0={{ fx: 0.803, fy: 0.5525 }} c={{ fx: 0.7915, fy: 0.546 }} p1={{ fx: 0.796, fy: 0.5355 }} cam={cam} start={730} dur={120} color="#4FC3F7" />
      <GlowL pt={MAGELANG} cam={cam} w={520} h={330} opacity={ap(frame, 45, 85)} />
      <PinL pt={MAGELANG} cam={cam} label="Magelang" sub="basis gerilya Pangeran Diponegoro" pop={pinPop} />
      <Chip pop={ap(frame, 800, 824)} style={{ left: 90, bottom: 128 }} fontSize={23}>
        ditangkap lewat tipu muslihat perundingan — bukan di medan perang
      </Chip>
      <Sequence from={540} durationInFrames={150} layout="none">
        <PhotoCard
          src="long/photos/diponegoro.jpg"
          caption="Penangkapan Diponegoro — lukisan Raden Saleh"
          dur={150}
          width={540}
          height={342}
          style={{ right: 70, top: 110 }}
        />
      </Sequence>
    </WorldMapL>
  );
};

// --- Seg-15: Museum Radya Pustaka (1028f) — museum facade panel ---------------------------
const Scene15: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: SOLO.fx, cy: SOLO.fy, dispW: 5500 }],
    [1028, { cx: SOLO.fx, cy: SOLO.fy, dispW: 6050 }],
  ]);
  return (
    <AbsoluteFill>
      <WorldMapL cam={cam} brightness={0.35} />
      <AbsoluteFill style={{ backgroundColor: "rgba(4,8,16,0.52)" }} />
      <div style={{ position: "absolute", left: 130, top: 250, width: 820, height: 560 }}>
        <svg width="820" height="560" viewBox="0 0 820 560">
          {/* stepped roof */}
          <g opacity={ap(frame, 240, 330)}>
            <path d="M 160 190 L 410 60 L 660 190 Z" fill="#5d4a2f" stroke="rgba(0,0,0,0.5)" strokeWidth={3} />
            <path d="M 235 150 L 410 66 L 585 150 Z" fill="#6d5738" />
            <rect x={398} y={28} width={24} height={40} rx={5} fill={GOLD} />
          </g>
          {/* entablature */}
          <rect x={130} y={190} width={560} height={30} rx={6} fill="#77694f" opacity={ap(frame, 180, 250)} />
          {/* columns */}
          {[170, 290, 410, 530].map((x, i) => (
            <rect key={i} x={x} y={220} width={34} height={270} rx={6} fill="#8a7a5c" opacity={ap(frame, 130 + i * 26, 175 + i * 26)} />
          ))}
          {/* base + door */}
          <g opacity={ap(frame, 55, 120)}>
            <rect x={110} y={490} width={600} height={26} rx={6} fill="#57492f" />
            <rect x={326} y={330} width={84} height={160} rx={8} fill="#2c2114" stroke={GOLD} strokeWidth={3} />
          </g>
        </svg>
        <div
          style={{
            textAlign: "center",
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 33,
            color: "#FFFFFF",
            textShadow: "0 3px 10px rgba(0,0,0,0.9)",
            opacity: ap(frame, 350, 385),
          }}
        >
          MUSEUM RADYA PUSTAKA — SURAKARTA
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 110,
          top: 120,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 118,
          color: GOLD,
          textShadow: "0 6px 26px rgba(0,0,0,0.8)",
          opacity: ap(frame, 200, 235),
          transform: `scale(${interpolate(ap(frame, 200, 235), [0, 1], [0.7, 1])})`,
        }}
      >
        1890
      </div>
      <Chip pop={ap(frame, 428, 452)} style={{ left: 90, top: 128 }}>
        museum tertua di Indonesia
      </Chip>
      <Chip pop={ap(frame, 558, 582)} style={{ left: 90, top: 204 }} fontSize={24}>
        naskah kuno · gamelan · benda pusaka Jawa
      </Chip>
      <Sequence from={630} durationInFrames={180} layout="none">
        <MgCard
          caption="Museum Radya Pustaka, Surakarta"
          dur={180}
          width={370}
          height={300}
          style={{ right: 80, top: 300 }}
          bg="linear-gradient(150deg, #3d2c14 0%, #241806 70%)"
        >
          <GlyphGamelan />
        </MgCard>
      </Sequence>
    </AbsoluteFill>
  );
};

// --- Seg-16: Cut Nyak Dien (983f) — guerrilla in Aceh, exile to Sumedang -------------------
const Scene16: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: ACEH.fx, cy: ACEH.fy, dispW: 6500 }],
    [450, { cx: ACEH.fx, cy: ACEH.fy, dispW: 6900 }],
    [700, { cx: 0.785, cy: 0.5, dispW: 3300 }],
    [983, { cx: 0.79, cy: 0.515, dispW: 4100 }],
  ]);
  const pinAcehPop = usePop(60);
  const pinSumPop = usePop(790);
  return (
    <WorldMapL cam={cam}>
      <GlowL pt={ACEH} cam={cam} w={480} h={320} opacity={ap(frame, 35, 75) * (1 - ap(frame, 640, 720))} />
      <RouteL p0={ACEH} c={{ fx: 0.758, fy: 0.479 }} p1={{ fx: 0.7725, fy: 0.4765 }} cam={cam} start={150} dur={180} />
      <RouteL p0={ACEH} c={{ fx: 0.772, fy: 0.512 }} p1={SUMEDANG} cam={cam} start={490} dur={250} color="#FF8A3D" width={5} />
      <PinL pt={ACEH} cam={cam} label="Aceh" sub="gerilya Cut Nyak Dien" pop={pinAcehPop * (1 - ap(frame, 640, 720))} />
      <PinL
        pt={SUMEDANG}
        cam={cam}
        label="Sumedang, Jawa Barat"
        sub="tempat pengasingan — jauh dari rumahnya"
        pop={pinSumPop}
        color="#FF8A3D"
        labelBelow
      />
      <Sequence from={745} durationInFrames={170} layout="none">
        <MgCard
          caption="Makam Cut Nyak Dien di Sumedang"
          dur={170}
          width={500}
          height={332}
          style={{ left: 70, top: 110 }}
          bg="linear-gradient(160deg, #274435 0%, #14231a 65%, #0b1710 100%)"
        >
          <GlyphNisan />
        </MgCard>
      </Sequence>
    </WorldMapL>
  );
};

// ===========================================================================
// SCENES 17–22
// ===========================================================================

// --- Seg-17: Kartini (952f) — resistance by pen -----------------------------------------
const Scene17: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = Array.from({ length: 8 });
  return (
    <PanelShell tint="#14263f">
      {/* Letter paper */}
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 165,
          width: 720,
          height: 620,
          backgroundColor: "#efe7d3",
          borderRadius: 10,
          boxShadow: "0 24px 70px rgba(0,0,0,0.65)",
          padding: "44px 52px",
          transform: "rotate(-1.4deg)",
          opacity: ap(frame, 40, 75),
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 27, color: "#5a4632", letterSpacing: 1 }}>
          Jepara — surat untuk sahabat di Eropa
        </div>
        <svg width="616" height="430" style={{ marginTop: 26 }}>
          {lines.map((_, i) => {
            const p = ap(frame, 95 + i * 40, 130 + i * 40);
            let d = `M 6 ${20 + i * 50}`;
            for (let g = 0; g < 7; g++) d += ` q 13 -16 26 0 t 26 0`;
            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="rgba(40,50,80,0.75)"
                strokeWidth={4.5}
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={100}
                strokeDashoffset={100 * (1 - p)}
              />
            );
          })}
          <g opacity={ap(frame, 520, 555)} transform="translate(520,368) rotate(24)">
            <path d="M 0 0 L 16 44 L -16 44 Z" fill="#2c2114" />
            <rect x={-4} y={-34} width={8} height={36} rx={3} fill={GOLD} />
          </g>
        </svg>
      </div>
      <Chip pop={ap(frame, 298, 322)} style={{ left: 880, top: 165 }} accent="#4FC3F7">
        Jepara → Eropa — kritik tajam soal pendidikan perempuan
      </Chip>
      <Chip pop={ap(frame, 768, 794)} style={{ left: 0, right: 0, bottom: 215, margin: "0 auto", width: 980, textAlign: "center" } as React.CSSProperties} fontSize={25}>
        HABIS GELAP TERBITLAH TERANG — surat-suratnya jadi buku
      </Chip>
      <Sequence from={600} durationInFrames={170} layout="none">
        <MgCard
          caption="Raden Ajeng Kartini"
          dur={170}
          width={330}
          height={428}
          style={{ right: 80, top: 250 }}
          bg="radial-gradient(300px 380px at 50% 40%, #31456b 0%, #141f33 78%)"
        >
          <GlyphPen />
        </MgCard>
      </Sequence>
    </PanelShell>
  );
};

// --- Seg-18: Sumpah Pemuda (931f) — the pledge, line by line -------------------------------
const Scene18: React.FC = () => {
  const frame = useCurrentFrame();
  const pledge = [
    { text: "SATU TANAH AIR", at: 120 },
    { text: "SATU BANGSA", at: 330 },
    { text: "SATU BAHASA", at: 540 },
  ];
  return (
    <PanelShell tint="#2f1410">
      {/* small house silhouette, Kramat Raya */}
      <svg width={430} height={300} style={{ position: "absolute", right: 110, top: 120, opacity: 0.55 * ap(frame, 50, 90) }}>
        <path d="M 40 150 L 215 40 L 390 150 Z" fill="#1c1410" stroke="rgba(255,212,0,0.35)" strokeWidth={3} />
        <rect x={80} y={150} width={270} height={130} fill="#1c1410" stroke="rgba(255,212,0,0.35)" strokeWidth={3} />
        <rect x={185} y={195} width={60} height={85} fill={GOLD} opacity={0.75} />
        <rect x={105} y={185} width={44} height={44} fill={GOLD} opacity={0.4} />
        <rect x={285} y={185} width={44} height={44} fill={GOLD} opacity={0.4} />
      </svg>
      <Chip pop={ap(frame, 55, 80)} style={{ left: 110, top: 120 }}>
        28 Oktober 1928 — sebuah rumah kecil di Jalan Kramat Raya, Jakarta
      </Chip>
      {pledge.map((l, i) => {
        const p = ap(frame, l.at, l.at + 26);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 110,
              top: 268 + i * 138,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 66,
              letterSpacing: 2,
              color: "#FFFFFF",
              textShadow: "0 4px 16px rgba(0,0,0,0.85)",
              opacity: p,
              transform: `translateX(${interpolate(p, [0, 1], [-36, 0])}px)`,
            }}
          >
            {l.text}
            <span style={{ color: GOLD }}>.</span>
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 700,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 104,
          letterSpacing: 4,
          color: GOLD,
          textShadow: "0 6px 26px rgba(0,0,0,0.85)",
          opacity: ap(frame, 716, 748),
          transform: `scale(${interpolate(ap(frame, 716, 748), [0, 1], [0.8, 1])})`,
          transformOrigin: "left center",
        }}
      >
        INDONESIA
      </div>
    </PanelShell>
  );
};

// --- Seg-19: Bahasa Persatuan (973f) — port languages unite ---------------------------------
const Scene19: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: INDO.fx, cy: INDO.fy, dispW: 3200 }],
    [973, { cx: INDO.fx, cy: INDO.fy, dispW: 3650 }],
  ]);
  const pops = [usePop(100), usePop(200), usePop(300), usePop(400), usePop(500)];
  const badgePop = ap(frame, 828, 856);
  return (
    <WorldMapL cam={cam}>
      <RouteL p0={ACEH} c={{ fx: 0.775, fy: 0.5 }} p1={JAKARTA} cam={cam} start={260} dur={170} width={4} />
      <RouteL p0={JAKARTA} c={{ fx: 0.815, fy: 0.545 }} p1={MAKASSAR} cam={cam} start={450} dur={160} width={4} />
      <RouteL p0={MAKASSAR} c={{ fx: 0.845, fy: 0.535 }} p1={RUN} cam={cam} start={630} dur={160} width={4} />
      <PinL pt={ACEH} cam={cam} label="Aceh" pop={pops[0]} />
      <PinL pt={JAKARTA} cam={cam} label="Batavia" pop={pops[2]} />
      <PinL pt={MAKASSAR} cam={cam} label="Makassar" pop={pops[3]} labelBelow />
      <PinL pt={RUN} cam={cam} label="Banda" pop={pops[4]} />
      {badgePop > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 196, display: "flex", justifyContent: "center", opacity: badgePop }}>
          <div
            style={{
              backgroundColor: "rgba(6,10,16,0.92)",
              borderBottom: `6px solid ${GOLD}`,
              borderRadius: 14,
              padding: "18px 36px 20px",
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 34,
              color: "#FFFFFF",
              boxShadow: "0 14px 44px rgba(0,0,0,0.55)",
            }}
          >
            BAHASA MELAYU → <span style={{ color: GOLD }}>BAHASA INDONESIA</span>
          </div>
        </div>
      ) : null}
    </WorldMapL>
  );
};

// --- Seg-20: BPUPKI (919f) — designing a nation, word by word ----------------------------------
const Scene20: React.FC = () => {
  const frame = useCurrentFrame();
  const seats: React.ReactNode[] = [];
  [9, 11, 13].forEach((count, r) => {
    for (let i = 0; i < count; i++) {
      const x = 600 + (i - (count - 1) / 2) * 82;
      const y = 330 + r * 78 + Math.abs(i - (count - 1) / 2) * 7;
      const p = ap(frame, 120 + (r * 13 + i) * 6, 142 + (r * 13 + i) * 6);
      seats.push(
        <g key={`${r}-${i}`} opacity={p}>
          <rect x={x - 26} y={y} width={52} height={40} rx={9} fill="#3d4b63" stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
          <circle cx={x} cy={y - 14} r={11} fill="#c9d4e6" />
        </g>
      );
    }
  });
  const docLines = ["Dasar negara", "Bentuk negara", "Undang-Undang Dasar", "Hukum & pemerintahan"];
  return (
    <PanelShell tint="#101f38">
      <svg width={1200} height={620} style={{ position: "absolute", left: 40, top: 130 }} viewBox="0 0 1200 620">
        <g opacity={ap(frame, 50, 90)}>
          <rect x={545} y={120} width={110} height={90} rx={8} fill="#57492f" stroke={GOLD} strokeWidth={3} />
          <line x1={600} y1={120} x2={600} y2={66} stroke="#c9d4e6" strokeWidth={5} strokeLinecap="round" />
          <circle cx={600} cy={58} r={10} fill={GOLD} />
          <path d="M 480 210 Q 600 178 720 210 L 720 232 Q 600 204 480 232 Z" fill="#77694f" />
        </g>
        {seats}
        <text x={600} y={602} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="rgba(255,255,255,0.75)">
          SIDANG BPUPKI · 1945
        </text>
      </svg>
      {/* Document panel */}
      <div
        style={{
          position: "absolute",
          right: 90,
          top: 165,
          width: 440,
          backgroundColor: "rgba(10,14,22,0.92)",
          border: "3px solid rgba(255,212,0,0.55)",
          borderRadius: 16,
          padding: "26px 32px 30px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
          opacity: ap(frame, 380, 420),
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: GOLD }}>UUD 1945</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 21, color: "rgba(255,255,255,0.75)", marginTop: 4 }}>
          dirancang kata per kata
        </div>
        {docLines.map((t, i) => (
          <div
            key={i}
            style={{
              marginTop: 18,
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 25,
              color: "#FFFFFF",
              opacity: ap(frame, 440 + i * 60, 472 + i * 60),
              borderBottom: "2px solid rgba(255,255,255,0.15)",
              paddingBottom: 10,
            }}
          >
            {i + 1}. {t}
          </div>
        ))}
      </div>
      <Chip pop={ap(frame, 726, 750)} style={{ left: 90, bottom: 140 }}>
        kemerdekaan tidak jatuh dari langit — ia dirancang
      </Chip>
    </PanelShell>
  );
};

// --- Seg-21: Proklamasi (897f) — typed overnight ------------------------------------------------
const Scene21: React.FC = () => {
  const frame = useCurrentFrame();
  const word = "PROKLAMASI";
  return (
    <PanelShell tint="#23130c">
      {/* sunrise glow */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(1000px 480px at 50% 108%, rgba(255,138,61,0.55) 0%, rgba(255,138,61,0) 70%)",
          opacity: ap(frame, 555, 760),
        }}
      />
      {/* typewriter */}
      <div style={{ position: "absolute", left: 120, top: 210, width: 760, height: 520 }}>
        <svg width="760" height="520" viewBox="0 0 760 520">
          <g opacity={ap(frame, 40, 80)}>
            <rect x={145} y={18} width={470} height={215} rx={8} fill="#efe7d3" stroke="rgba(0,0,0,0.4)" strokeWidth={3} />
          </g>
          <g opacity={ap(frame, 90, 140)}>
            <path d="M 130 470 L 190 260 L 570 260 L 630 470 Z" fill="#2b2f36" stroke="rgba(0,0,0,0.6)" strokeWidth={3} />
            <rect x={170} y={286} width={420} height={26} rx={8} fill="#454b58" />
            {[0, 1, 2].map((r) =>
              Array.from({ length: 9 }).map((_, i) => (
                <circle key={`${r}-${i}`} cx={225 + i * 39} cy={345 + r * 36} r={12} fill="#c9d4e6" opacity={0.85} />
              ))
            )}
            <rect x={300} y={452} width={160} height={16} rx={8} fill="#c9d4e6" />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 62, textAlign: "center" }}>
          {word.split("").map((ch, i) => (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 40,
                letterSpacing: 4,
                color: "#2c2114",
                opacity: ap(frame, 300 + i * 22, 318 + i * 22),
              }}
            >
              {ch}
            </span>
          ))}
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: 18.5,
              lineHeight: 1.35,
              width: 400,
              marginLeft: "auto",
              marginRight: "auto",
              color: "#5a4632",
              marginTop: 12,
              opacity: ap(frame, 545, 580),
            }}
          >
            diketik Sayuti Melik — menjelang subuh, 17 Agustus 1945
          </div>
        </div>
      </div>
      <Chip pop={ap(frame, 690, 714)} style={{ left: 90, bottom: 140 }} fontSize={24}>
        disusun semalaman di rumah Laksamana Maeda, Jakarta
      </Chip>
      <Sequence from={590} durationInFrames={150} layout="none">
        <PhotoCard
          src="long/photos/proklamasi.jpg"
          caption="Pembacaan Proklamasi — Pegangsaan Timur, Jakarta"
          dur={150}
          width={540}
          height={382}
          style={{ right: 70, top: 118 }}
        />
      </Sequence>
    </PanelShell>
  );
};

// --- Seg-22: Bendera Fatmawati (898f) — the hand-sewn flag ---------------------------------------
const Scene22: React.FC = () => {
  const frame = useCurrentFrame();
  const stitchP = ap(frame, 200, 500);
  const wave = Math.sin(frame / 20) * 1.1;
  return (
    <PanelShell tint="#2b0f14">
      <svg width={980} height={580} style={{ position: "absolute", left: 240, top: 150 }} viewBox="0 0 980 580">
        <rect x={52} y={30} width={12} height={520} rx={6} fill="#8a7a5c" />
        <circle cx={58} cy={24} r={12} fill={GOLD} />
        <g transform={`skewY(${wave})`} style={{ transformOrigin: "70px 200px" }}>
          <rect x={70} y={50} width={720} height={180} fill="#d23b2e" opacity={ap(frame, 60, 110)} />
          <rect x={70} y={230} width={720} height={180} fill="#f2ede2" opacity={ap(frame, 60, 110)} />
          <line
            x1={78}
            y1={230}
            x2={782}
            y2={230}
            stroke="#8a6f47"
            strokeWidth={5}
            strokeDasharray="14 10"
            pathLength={100}
            strokeDashoffset={0}
            opacity={stitchP}
          />
          <g opacity={stitchP * (1 - ap(frame, 505, 535))} transform={`translate(${78 + 704 * stitchP}, 230)`}>
            <line x1={0} y1={0} x2={26} y2={-20} stroke="#d9d9d9" strokeWidth={5} strokeLinecap="round" />
            <circle cx={28} cy={-22} r={6} fill="none" stroke="#d9d9d9" strokeWidth={4} />
          </g>
        </g>
        <text x={430} y={490} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#FFFFFF" opacity={ap(frame, 520, 555)}>
          SANG SAKA MERAH PUTIH PERTAMA
        </text>
      </svg>
      <Chip pop={ap(frame, 538, 562)} style={{ left: 1100, top: 600 }}>
        dijahit tangan oleh Fatmawati — tanpa mesin
      </Chip>
      <Chip pop={ap(frame, 660, 684)} style={{ left: 1100, top: 682 }} fontSize={23}>
        kainnya diperoleh dengan susah payah, dijahit dalam waktu singkat
      </Chip>
      <Sequence from={570} durationInFrames={170} layout="none">
        <MgCard
          caption="Fatmawati Soekarno"
          dur={170}
          width={320}
          height={402}
          style={{ right: 80, top: 118 }}
          bg="linear-gradient(150deg, #40222a 0%, #220f16 70%)"
        >
          <GlyphStitch />
        </MgCard>
      </Sequence>
    </PanelShell>
  );
};

// ===========================================================================
// SCENES 23–28
// ===========================================================================

// --- Seg-23: Pertempuran Surabaya (935f) ---------------------------------------------------
const Scene23: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: SURABAYA.fx, cy: SURABAYA.fy, dispW: 7000 }],
    [935, { cx: SURABAYA.fx, cy: SURABAYA.fy, dispW: 8300 }],
  ]);
  const pinPop = usePop(80);
  const battlePulse = 0.6 + 0.3 * Math.sin(frame / 6);
  return (
    <WorldMapL cam={cam}>
      <GlowL pt={SURABAYA} cam={cam} w={560} h={360} opacity={battlePulse * ap(frame, 85, 130)} color="#FF5A3D" />
      <PinL pt={SURABAYA} cam={cam} label="Surabaya" sub="pertempuran berminggu-minggu" pop={pinPop} />
      {/* Radio Bung Tomo tower */}
      <svg width={300} height={300} style={{ position: "absolute", right: 130, top: 90, opacity: ap(frame, 330, 365) }}>
        {[0, 1, 2].map((i) => {
          const r = ((frame * 1.1 + i * 42) % 126) + 12;
          return (
            <circle key={i} cx={150} cy={92} r={r} fill="none" stroke={GOLD} strokeWidth={4} opacity={0.75 * (1 - r / 150)} />
          );
        })}
        <path d="M 150 92 L 118 240 L 182 240 Z" fill="none" stroke="#c9d4e6" strokeWidth={6} />
        <line x1={128} y1={196} x2={172} y2={196} stroke="#c9d4e6" strokeWidth={5} />
        <circle cx={150} cy={92} r={10} fill={GOLD} />
        <rect x={96} y={240} width={108} height={14} rx={6} fill="#454b58" />
      </svg>
      <Chip pop={ap(frame, 378, 402)} style={{ right: 90, top: 400 }} fontSize={23}>
        siaran radio Bung Tomo membakar semangat kota
      </Chip>
      <Chip pop={ap(frame, 690, 714)} style={{ left: 90, bottom: 140 }}>
        kini diperingati setiap tahun sebagai Hari Pahlawan
      </Chip>
    </WorldMapL>
  );
};

// --- Seg-24: Garuda Terbang Pertama (828f) ------------------------------------------------------
const Scene24: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: INDO.fx, cy: INDO.fy, dispW: 3400 }],
    [240, { cx: 0.802, cy: 0.537, dispW: 9800 }],
    [560, { cx: 0.8015, cy: 0.5365, dispW: 11800 }],
    [828, { cx: 0.802, cy: 0.536, dispW: 9200 }],
  ]);
  const pinYogPop = usePop(60);
  const pinJakPop = usePop(480);
  const planeT = apE(frame, 150, 450);
  const head = bezPt(YOGYA, { fx: 0.798, fy: 0.531 }, JAKARTA, planeT);
  const hp = projectL(head.fx, head.fy, cam);
  return (
    <WorldMapL cam={cam}>
      <RouteL p0={YOGYA} c={{ fx: 0.798, fy: 0.531 }} p1={JAKARTA} cam={cam} start={150} dur={300} color="#4FC3F7" />
      {planeT > 0 && planeT < 1 ? (
        <svg
          width={128}
          height={54}
          style={{ position: "absolute", left: hp.x - 64, top: hp.y - 27, transform: "rotate(-16deg)" }}
        >
          <path d="M 6 24 Q 40 10 98 20 L 100 24 Q 60 34 20 30 Z" fill="#EDE6D6" stroke="rgba(0,0,0,0.4)" strokeWidth={2} />
          <path d="M 44 18 L 62 2 L 70 3 L 62 19 Z" fill="#c9d4e6" />
          <path d="M 12 22 L 2 8 L 10 7 L 20 20 Z" fill="#d23b2e" />
          <circle cx={82} cy={21} r={3.4} fill="#2c2114" />
          <circle cx={68} cy={22} r={3.4} fill="#2c2114" />
          <circle cx={54} cy={23} r={3.4} fill="#2c2114" />
        </svg>
      ) : null}
      <PinL pt={YOGYA} cam={cam} label="Yogyakarta" sub="ibu kota perjuangan" pop={pinYogPop} labelBelow />
      <PinL pt={JAKARTA} cam={cam} label="Jakarta" pop={pinJakPop} color="#4FC3F7" />
      <Chip pop={ap(frame, 558, 582)} style={{ right: 90, top: 118 }} accent="#4FC3F7">
        1949 — Indonesian Airways, penerbangan pertama Garuda
      </Chip>
      <Chip pop={ap(frame, 638, 662)} style={{ left: 90, bottom: 200 }} fontSize={24}>
        dari pinisi yang mengandalkan angin…
      </Chip>
      <Chip pop={ap(frame, 714, 738)} style={{ left: 90, bottom: 128 }} fontSize={24}>
        …ke pesawat terbang dalam waktu kurang dari satu generasi
      </Chip>
    </WorldMapL>
  );
};

// --- Seg-25: Konferensi Asia-Afrika (902f) — arcs converge on Bandung ------------------------------
const Scene25: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: 0.72, cy: 0.44, dispW: 2150 }],
    [500, { cx: BANDUNG.fx, cy: BANDUNG.fy, dispW: 3900 }],
    [902, { cx: BANDUNG.fx, cy: BANDUNG.fy, dispW: 5600 }],
  ]);
  const pinPop = usePop(430);
  const arc = (from: Pt, start: number) => ({
    p0: from,
    c: { fx: (from.fx + BANDUNG.fx) / 2, fy: Math.min(from.fy, BANDUNG.fy) - 0.055 },
    p1: BANDUNG,
    start,
  });
  return (
    <WorldMapL cam={cam}>
      <RouteL {...arc(INDIA, 100)} cam={cam} dur={200} width={4} />
      <RouteL {...arc(CHINA, 180)} cam={cam} dur={200} width={4} />
      <RouteL {...arc(EGYPT, 260)} cam={cam} dur={200} width={4} />
      <RouteL {...arc(ETHIOPIA, 340)} cam={cam} dur={200} width={4} />
      <GlowL pt={BANDUNG} cam={cam} w={430} h={280} opacity={ap(frame, 415, 455)} />
      <PinL pt={BANDUNG} cam={cam} label="Bandung" sub="Gedung Merdeka — tuan rumah dunia" pop={pinPop} />
      <Chip pop={ap(frame, 716, 740)} style={{ left: 90, bottom: 200 }} fontSize={23}>
        melahirkan Dasasila Bandung — cikal bakal Gerakan Non-Blok
      </Chip>
      <Sequence from={545} durationInFrames={160} layout="none">
        <MgCard
          caption="Konferensi Asia-Afrika — Bandung, 1955"
          dur={160}
          width={520}
          height={368}
          style={{ right: 70, top: 110 }}
          bg="linear-gradient(150deg, #31435f 0%, #16222f 70%)"
        >
          <GlyphGedung />
        </MgCard>
      </Sequence>
    </WorldMapL>
  );
};

// --- Seg-26: Asian Games 1962 (893f) — the stadium rises ----------------------------------------------
const Scene26: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <PanelShell tint="#0d2b1a">
      <div
        style={{
          position: "absolute",
          left: 92,
          top: 84,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 104,
          color: GOLD,
          textShadow: "0 6px 26px rgba(0,0,0,0.8)",
          opacity: ap(frame, 278, 312),
          transform: `scale(${interpolate(ap(frame, 278, 312), [0, 1], [0.7, 1])})`,
          transformOrigin: "left center",
        }}
      >
        1962
      </div>
      <svg width={1000} height={430} style={{ position: "absolute", left: 460, top: 105 }} viewBox="0 0 1000 430">
        {/* floodlights */}
        <g opacity={ap(frame, 320, 400)}>
          {[120, 880].map((x, i) => (
            <g key={i}>
              <line x1={x} y1={150} x2={x + (i ? -18 : 18)} y2={330} stroke="#8a7a5c" strokeWidth={8} />
              <circle cx={x} cy={138} r={15} fill="#FFF6C9" />
              <circle cx={x} cy={138} r={30} fill="none" stroke="rgba(255,246,201,0.4)" strokeWidth={4} />
            </g>
          ))}
        </g>
        {/* bowl tiers */}
        <g opacity={ap(frame, 60, 140)}>
          <ellipse cx={500} cy={280} rx={440} ry={118} fill="#3d4b63" stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
        </g>
        <g opacity={ap(frame, 150, 230)}>
          <ellipse cx={500} cy={272} rx={392} ry={102} fill="#4a5a76" />
          <ellipse cx={500} cy={266} rx={344} ry={88} fill="#37455c" />
        </g>
        <g opacity={ap(frame, 240, 320)}>
          <ellipse cx={500} cy={262} rx={292} ry={72} fill="#2e7d46" stroke="rgba(255,255,255,0.5)" strokeWidth={3} />
          <ellipse cx={500} cy={262} rx={150} ry={36} fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth={3} />
        </g>
        <text x={500} y={405} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={31} fill="#FFFFFF" opacity={ap(frame, 400, 435)}>
          STADION UTAMA GELORA BUNG KARNO
        </text>
      </svg>
      <Chip pop={ap(frame, 588, 612)} style={{ left: 90, top: 560 }}>
        negeri yang baru 17 tahun merdeka menggelar pesta olahraga terbesar di Asia
      </Chip>
      <Sequence from={555} durationInFrames={150} layout="none">
        <MgCard
          caption="Stadion Utama Gelora Bung Karno, Jakarta"
          dur={150}
          width={780}
          height={188}
          style={{ left: 570, bottom: 210 }}
          bg="radial-gradient(500px 200px at 50% 45%, #1d4630 0%, #0d2417 78%)"
        >
          <GlyphMedal />
        </MgCard>
      </Sequence>
    </PanelShell>
  );
};

// --- Seg-27: 17.000 Pulau (1011f) — the archipelago lights up ----------------------------------------------
const ISLAND_DOTS: Pt[] = [
  { fx: 0.765, fy: 0.47 }, { fx: 0.775, fy: 0.487 }, { fx: 0.786, fy: 0.503 }, { fx: 0.795, fy: 0.517 },
  { fx: 0.797, fy: 0.534 }, { fx: 0.806, fy: 0.542 }, { fx: 0.813, fy: 0.54 },
  { fx: 0.819, fy: 0.546 }, { fx: 0.824, fy: 0.548 }, { fx: 0.833, fy: 0.549 }, { fx: 0.844, fy: 0.555 },
  { fx: 0.81, fy: 0.497 }, { fx: 0.824, fy: 0.501 }, { fx: 0.818, fy: 0.518 }, { fx: 0.803, fy: 0.512 },
  { fx: 0.832, fy: 0.529 }, { fx: 0.836, fy: 0.513 }, { fx: 0.84, fy: 0.524 },
  { fx: 0.854, fy: 0.496 }, { fx: 0.86, fy: 0.525 },
  { fx: 0.878, fy: 0.512 }, { fx: 0.895, fy: 0.518 }, { fx: 0.91, fy: 0.525 },
];
const Scene27: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: INDO.fx, cy: INDO.fy, dispW: 3300 }],
    [1011, { cx: INDO.fx, cy: INDO.fy, dispW: 3580 }],
  ]);
  return (
    <WorldMapL cam={cam}>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        {ISLAND_DOTS.map((d, i) => {
          const p = projectL(d.fx, d.fy, cam);
          const pop = ap(frame, 400 + i * 13, 414 + i * 13);
          const pulse = 1 + 0.25 * Math.sin(frame / 6 + i);
          return (
            <g key={i} opacity={pop}>
              <circle cx={p.x} cy={p.y} r={13 * pulse} fill="none" stroke={GOLD} strokeWidth={2.5} opacity={0.55} />
              <circle cx={p.x} cy={p.y} r={6.5} fill={GOLD} stroke="#FFF" strokeWidth={2} />
            </g>
          );
        })}
      </svg>
      <Chip pop={ap(frame, 828, 852)} style={{ left: 90, bottom: 200 }}>
        disatukan oleh laut yang sama, satu bahasa, dan gagasan tua bernama Nusantara
      </Chip>
      <Sequence from={55} durationInFrames={150} layout="none">
        <PhotoCard
          src="long/footage-islands.mp4"
          caption="Kepulauan Indonesia dari udara"
          dur={150}
          width={560}
          height={330}
          style={{ right: 70, top: 110 }}
          video
        />
      </Sequence>
    </WorldMapL>
  );
};

// --- Seg-28: Penutup (500f) — zoom out + the two closing questions ----------------------------------------------
const Scene28: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camTrack(frame, [
    [0, { cx: INDO.fx, cy: INDO.fy, dispW: 3900 }],
    [500, { cx: 0.83, cy: 0.5, dispW: 2950 }],
  ]);
  const endPop = ap(frame, 330, 366);
  return (
    <WorldMapL cam={cam}>
      <Chip pop={ap(frame, 78, 102) * (1 - ap(frame, 318, 336))} style={{ left: 0, right: 0, top: 240, margin: "0 auto", width: 620, textAlign: "center" } as React.CSSProperties} fontSize={30}>
        Pulau Run ⇄ Manhattan?
      </Chip>
      <Chip pop={ap(frame, 196, 220) * (1 - ap(frame, 318, 336))} style={{ left: 0, right: 0, top: 330, margin: "0 auto", width: 900, textAlign: "center" } as React.CSSProperties} fontSize={30} accent="#FF8A3D">
        Ikut menyerang Batavia — atau jadi pedagang pala yang kaya raya?
      </Chip>
      {endPop > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 330,
            textAlign: "center",
            opacity: endPop,
            transform: `scale(${interpolate(endPop, [0, 1], [0.85, 1])})`,
          }}
        >
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 76, letterSpacing: 4, color: GOLD, textShadow: "0 6px 28px rgba(0,0,0,0.9)" }}>
            KISAH SEJARAH DUNIA
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 31, color: "#FFFFFF", marginTop: 18, textShadow: "0 3px 12px rgba(0,0,0,0.9)" }}>
            Tulis di komentar — kisah mana yang paling bikin kamu melongo?
          </div>
        </div>
      ) : null}
    </WorldMapL>
  );
};

// ===========================================================================
// MAIN COMPOSITION
// ===========================================================================
const SCENES: React.FC[] = [
  Scene01, Scene02, Scene03, Scene04, Scene05, Scene06, Scene07, Scene08,
  Scene09, Scene10, Scene11, Scene12, Scene13, Scene14, Scene15, Scene16,
  Scene17, Scene18, Scene19, Scene20, Scene21, Scene22, Scene23, Scene24,
  Scene25, Scene26, Scene27, Scene28,
];

interface OverlayItem {
  key: string;
  from: number;
  durationInFrames: number;
  node: React.ReactNode;
}
const buildOverlays = (): OverlayItem[] => {
  const items: OverlayItem[] = [];
  for (let seg = 1; seg <= 28; seg++) {
    items.push({
      key: `lt-${seg}`,
      from: Math.round((segStartS[String(seg)] + 0.3) * FPS),
      durationInFrames: 105,
      node: (
        <LT1080
          title={ltTitles[String(seg)]}
          kicker={seg === 28 ? "Penutup" : "Kisah Sejarah"}
          dur={105}
        />
      ),
    });
  }
  for (const [segStr, text] of Object.entries(emphasisMap)) {
    const seg = Number(segStr);
    const offset = seg === 1 ? 5 : seg === 27 ? 13 : 6;
    items.push({
      key: `em-${seg}`,
      from: Math.round((segStartS[segStr] + offset) * FPS),
      durationInFrames: 120,
      node: <EM1080 text={text} dur={120} />,
    });
  }
  for (const d of data.diagrams) {
    items.push({
      key: `dg-${d.seg}`,
      from: Math.round((segStartS[String(d.seg)] + d.startOffset) * FPS),
      durationInFrames: 180,
      node: <DG1080 image={d.image} title={d.title} dur={180} />,
    });
  }
  return items;
};
const OVERLAYS = buildOverlays();

export const VideoPanjang: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#04182e" }}>
      {/* MG scenes (the base layer IS the motion graphics) */}
      {SCENES.map((Scene, i) => (
        <Sequence key={`sc-${i}`} from={SEG_START_F[i]} durationInFrames={SEG_DUR_F[i]} layout="none">
          <Scene />
        </Sequence>
      ))}
      {/* readability gradient */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.55) 100%)",
        }}
      />
      {/* spec overlays: lower thirds, emphasis, diagrams */}
      {OVERLAYS.map((o) => (
        <Sequence key={o.key} from={o.from} durationInFrames={o.durationInFrames} layout="none">
          {o.node}
        </Sequence>
      ))}
      <Watermark />
      <Subtitles />
      {/* audio: per-segment narration + looped backsound under it */}
      {SEG_START_F.map((f, i) => (
        <Sequence key={`au-${i}`} from={f} durationInFrames={SEG_DUR_F[i]}>
          <Audio src={staticFile(`long/seg-${String(i + 1).padStart(2, "0")}.mp3`)} />
        </Sequence>
      ))}
      {/* backsound: two 180s halves (single file was too large for the push route), looped as a pair */}
      <Loop durationInFrames={10800}>
        <Sequence from={0} durationInFrames={5400}>
          <Audio src={staticFile("long/backsound-a.mp3")} volume={0.12} />
        </Sequence>
        <Sequence from={5400} durationInFrames={5400}>
          <Audio src={staticFile("long/backsound-b.mp3")} volume={0.12} />
        </Sequence>
      </Loop>
    </AbsoluteFill>
  );
};
