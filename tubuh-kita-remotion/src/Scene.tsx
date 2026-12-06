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
import { FONT } from "./fonts";
import type { SegCfg } from "./config";

// ---------- deterministic RNG ----------
export function rng(seed: number) {
  let a = seed * 2654435761 % 4294967296;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ---------- animated neuron network (background & hero) ----------
export const NeuronField: React.FC<{
  seed: number;
  density?: number; // nodes count
  accent: string;
  grow?: boolean; // nodes appear progressively across the segment
  progress: number; // 0..1 across segment
  opacity?: number;
}> = ({ seed, density = 34, accent, grow = false, progress, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const rand = rng(seed);
  const nodes = Array.from({ length: density }, (_, i) => ({
    x: rand() * width,
    y: rand() * height,
    r: 2.5 + rand() * 4.5,
    ph: rand() * Math.PI * 2,
    appear: rand(),
  }));
  const edges: { a: number; b: number; off: number }[] = [];
  for (let i = 0; i < density; i++) {
    for (let j = i + 1; j < density; j++) {
      const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
      if (dx * dx + dy * dy < (width * 0.21) ** 2) edges.push({ a: i, b: j, off: rand() });
    }
  }
  const visible = (n: { appear: number }) => !grow || n.appear <= progress * 1.15;
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity }}>
      {edges.map((e, i) => {
        const A = nodes[e.a], B = nodes[e.b];
        if (!visible(A) || !visible(B)) return null;
        const t = ((frame * 0.006 + e.off) % 1 + 1) % 1;
        const px = A.x + (B.x - A.x) * t, py = A.y + (B.y - A.y) * t;
        return (
          <g key={i}>
            <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={accent} strokeOpacity={0.16} strokeWidth={1.4} />
            <circle cx={px} cy={py} r={3.2} fill={accent} opacity={0.85} />
          </g>
        );
      })}
      {nodes.map((n, i) => {
        if (!visible(n)) return null;
        const pulse = 0.65 + 0.35 * Math.sin(frame * 0.07 + n.ph);
        return <circle key={i} cx={n.x} cy={n.y} r={n.r * pulse + 1.2} fill="#E0F2FE" opacity={0.75 * pulse} />;
      })}
    </svg>
  );
};

// ---------- big number / emphasis ----------
export const BigOverlay: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!cfg.big) return null;
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const big = cfg.big;
  const num =
    big.kind === "count"
      ? Math.round(interpolate(frame, [0, Math.round(fps * 1.1)], [0, big.value], { extrapolateRight: "clamp" }))
      : null;
  const main = big.kind === "count" ? `${num}${big.suffix}` : big.text;
  const fs = layout === "long" ? (main.length > 14 ? 92 : 128) : main.length > 14 ? 84 : 118;
  return (
    <div
      style={{
        position: "absolute",
        left: layout === "long" ? 90 : 0,
        right: layout === "long" ? undefined : 0,
        top: layout === "long" ? 300 : 330,
        width: layout === "long" ? 1000 : undefined,
        textAlign: layout === "long" ? "left" : "center",
        transform: `scale(${0.7 + 0.3 * enter})`,
        opacity: enter,
        fontFamily: FONT,
      }}
    >
      <div style={{ fontSize: fs, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.02, textShadow: `0 0 34px ${cfg.accent}, 0 6px 0 rgba(0,0,0,.45)` }}>
        {main}
      </div>
      <div style={{ marginTop: 14, fontSize: layout === "long" ? 37 : 40, fontWeight: 700, color: cfg.accent, letterSpacing: 1.5 }}>
        {big.label}
      </div>
    </div>
  );
};

// ---------- headline chip ----------
export const Headline: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short" }> = ({ cfg, seg, layout }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 15, stiffness: 140 } });
  return (
    <div
      style={{
        position: "absolute",
        top: layout === "long" ? 54 : 120,
        left: layout === "long" ? 72 : 64,
        right: layout === "short" ? 64 : undefined,
        transform: `translateX(${(1 - s) * -60}px)`,
        opacity: s,
        fontFamily: FONT,
      }}
    >
      <div style={{ display: "inline-block", background: cfg.accent, color: "#0B1030", fontWeight: 800, fontSize: layout === "long" ? 25 : 30, padding: "6px 16px", borderRadius: 999, letterSpacing: 2 }}>
        FAKTA {seg} / 27
      </div>
      <div style={{ marginTop: 14, fontSize: layout === "long" ? 47 : 56, fontWeight: 800, color: "#fff", lineHeight: 1.12, maxWidth: layout === "long" ? 1150 : 1250, textShadow: "0 4px 18px rgba(0,0,0,.65)" }}>
        {cfg.headline}
      </div>
    </div>
  );
};

// ---------- photo / AI image card (real-media insert, ≤2% of runtime) ----------
// 98% motion-graphics standard (user, 2026-12-06 22:48 WIB): image inserts may
// total at most 2% of the runtime (long ≤17.8s of 889s; short ≤2.5s of 124s),
// so only the strongest moments keep a card, inside these segment-local frame
// windows: long seg-01 (hook) + seg-27 (closing) = 17.0s; short seg-01 = 2.4s.
// Position (user, 2026-12-06 22:44 WIB): cards sit HIGH — bottom edge incl. the
// entry dip stays above the subtitle zone (long: bottom 280 → edge y=800,
// dip 870 < 890; short: bottom 800 → edge y=1760 = 68.8%, dip 1830 = 71.5%).
const CARD_WINDOWS: Record<"long" | "short", Record<number, [number, number]>> = {
  long: { 1: [240, 495], 27: [300, 555] },
  short: { 1: [240, 312] },
};

export const ImageCard: React.FC<{ cfg: SegCfg; seg: number; dur: number; layout: "long" | "short" }> = ({ cfg, seg, dur, layout }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  if (!cfg.image) return null;
  const win = CARD_WINDOWS[layout][seg];
  if (!win) return null;
  const start = win[0];
  const end = Math.min(win[1], dur);
  if (frame < start || frame > end) return null;
  const s = spring({ frame: frame - start, fps, config: { damping: 17, stiffness: 110 } });
  const fadeOut = Math.min(1, Math.max(0, (end - frame) / 15));
  const breathe = 1 + 0.035 * ((frame - start) / Math.max(1, end - start));
  const long = layout === "long";
  const w = long ? 620 : 900;
  const h = long ? 430 : 640;
  return (
    <div
      style={{
        position: "absolute",
        right: long ? 80 : (width - w) / 2,
        bottom: long ? 280 : 800,
        width: w,
        height: h,
        borderRadius: 26,
        overflow: "hidden",
        border: `4px solid ${cfg.accent}`,
        boxShadow: `0 0 44px ${cfg.accent}66, 0 24px 60px rgba(0,0,0,.55)`,
        transform: `translateY(${(1 - s) * 70}px) scale(${0.94 + 0.06 * s})`,
        opacity: s * fadeOut,
      }}
    >
      <Img
        src={staticFile(`img/${cfg.image}`)}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${breathe})` }}
      />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 62%, rgba(4,6,20,.55))" }} />
    </div>
  );
};

// ---------- brain map with regions ----------
const REGIONS: Record<string, { cx: number; cy: number; r: number; label: string }> = {
  frontal: { cx: 165, cy: 200, r: 56, label: "LOBUS FRONTAL" },
  parietal: { cx: 330, cy: 118, r: 50, label: "LOBUS PARIETAL" },
  temporal: { cx: 320, cy: 305, r: 46, label: "LOBUS TEMPORAL" },
  occipital: { cx: 492, cy: 205, r: 42, label: "LOBUS OKSIPITAL" },
  hipotalamus: { cx: 322, cy: 268, r: 26, label: "HIPOTALAMUS" },
  amigdala: { cx: 288, cy: 262, r: 21, label: "AMIGDALA" },
  hipokampus: { cx: 356, cy: 292, r: 25, label: "HIPOKAMPUS" },
};

export const BrainMap: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const scale = long ? 1.28 : 1.9;
  const left = long ? (cfg.big ? 640 : 120) : 170;
  const top = long ? 318 : 700;
  const region = cfg.region ?? "all";
  const keys = region === "all" || region === "multi"
    ? ["frontal", "parietal", "temporal", "occipital"]
    : [region];
  return (
    <div style={{ position: "absolute", left, top, transform: `scale(${scale})`, transformOrigin: "top left" }}>
      <svg width={620} height={470}>
        {/* cerebrum silhouette */}
        <path
          d="M92 268 C60 190 96 96 196 66 C250 30 356 34 420 74 C512 92 552 176 528 252 C548 322 486 388 402 384 C330 410 218 398 168 356 C104 344 76 322 92 268 Z"
          fill="#131C4E" stroke="#3D5AFE" strokeWidth={4}
        />
        {/* cerebellum + stem */}
        <ellipse cx={492} cy={392} rx={58} ry={34} fill="#131C4E" stroke="#3D5AFE" strokeWidth={4} />
        <rect x={428} y={392} width={26} height={62} rx={12} fill="#131C4E" stroke="#3D5AFE" strokeWidth={4} />
        {/* gyrus squiggles */}
        {[
          "M150 150 q40 -34 84 -12 M250 96 q44 -20 84 6 M398 130 q40 4 52 40 M140 250 q44 -18 82 2 M268 210 q40 -14 76 4 M180 320 q40 16 84 2",
        ].map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#5B7FFF" strokeWidth={5} strokeLinecap="round" opacity={0.65} />
        ))}
        {keys.map((k, idx) => {
          const r = REGIONS[k];
          const phase = region === "multi" ? (Math.sin(frame * 0.05 - idx * 1.4) + 1) / 2 : (Math.sin(frame * 0.09) + 1) / 2;
          const active = region === "all" ? 0.35 + 0.3 * phase : 0.55 + 0.45 * phase;
          return (
            <g key={k}>
              <circle cx={r.cx} cy={r.cy} r={r.r} fill={cfg.accent} opacity={active * 0.5} />
              <circle cx={r.cx} cy={r.cy} r={r.r * (0.8 + 0.12 * phase)} fill="none" stroke={cfg.accent} strokeWidth={3} opacity={0.9} />
            </g>
          );
        })}
        {region === "amigdala" &&
          [0, 1, 2].map((i) => {
            const rr = ((frame * 1.6 + i * 46) % 138) + 24;
            return <circle key={i} cx={REGIONS.amigdala.cx} cy={REGIONS.amigdala.cy} r={rr} fill="none" stroke="#FBBF24" strokeWidth={4} opacity={Math.max(0, 0.75 - rr / 200)} />;
          })}
      </svg>
    </div>
  );
};

// ---------- signal path (seg-03) ----------
export const SignalPath: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const long = layout === "long";
  const W = long ? 1500 : 1180;
  const H = 300;
  const left = long ? 110 : (width - W) / 2;
  const top = long ? 560 : 880;
  const pts: string[] = [];
  for (let x = 0; x <= W; x += 30) {
    const y = H / 2 + Math.sin(x / 130) * 78 * Math.sin(x / 420 + 1);
    pts.push(`${x},${y}`);
  }
  const t = (frame % 90) / 90;
  const px = t * W;
  const py = H / 2 + Math.sin(px / 130) * 78 * Math.sin(px / 420 + 1);
  return (
    <div style={{ position: "absolute", left, top }}>
      <svg width={W} height={H}>
        <polyline points={pts.join(" ")} fill="none" stroke="#33448F" strokeWidth={10} strokeLinecap="round" />
        <polyline points={pts.filter((_, i) => i * 30 <= px).join(" ")} fill="none" stroke={cfg.accent} strokeWidth={10} strokeLinecap="round" />
        {[...Array(7)].map((_, i) => {
          const bx = px - i * 34;
          if (bx < 0) return null;
          const by = H / 2 + Math.sin(bx / 130) * 78 * Math.sin(bx / 420 + 1);
          return <circle key={i} cx={bx} cy={by} r={17 - i * 1.8} fill={cfg.accent} opacity={0.9 - i * 0.12} />;
        })}
        <text x={W - 10} y={44} textAnchor="end" fill="#fff" fontFamily={FONT} fontWeight={800} fontSize={40}>
          ⚡ REFLEKS TANPA BERPIKIR
        </text>
      </svg>
    </div>
  );
};

// ---------- comparison bars (seg-04) ----------
export const Bars: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const long = layout === "long";
  const W = long ? 1180 : 1150;
  const left = long ? 100 : (width - W) / 2;
  const top = long ? 566 : 1150;
  const rows = [
    { label: "ENERGI TUBUH DIPAKAI OTAK", pct: 20, color: cfg.accent, disp: "20%" },
    { label: "BERAT OTAK DARI BERAT BADAN", pct: 2, color: "#5B7FFF", disp: "2%" },
  ];
  return (
    <div style={{ position: "absolute", left, top, width: W, fontFamily: FONT }}>
      {rows.map((r, i) => {
        const w = interpolate(frame, [fps * 0.4 + i * 10, fps * 1.6 + i * 10], [0, (r.pct / 20) * (W - 190)], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={i} style={{ marginBottom: 32 }}>
            <div style={{ color: "#C7D2FE", fontWeight: 700, fontSize: long ? 30 : 34, letterSpacing: 1, marginBottom: 12 }}>{r.label}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ height: long ? 58 : 66, width: Math.max(46, w), background: `linear-gradient(90deg, ${r.color}, ${r.color}BB)`, borderRadius: 14, boxShadow: `0 0 26px ${r.color}55` }} />
              <div style={{ color: "#fff", fontWeight: 800, fontSize: long ? 52 : 58 }}>{r.disp}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- memory blocks reassembling (seg-06) ----------
export const Blocks: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const long = layout === "long";
  const cols = 6, rowsN = 3, cell = long ? 84 : 128, gap = long ? 12 : 14;
  const W = cols * (cell + gap);
  const left = long ? 110 : (width - W) / 2;
  const top = long ? 535 : 1120;
  const rand = rng(606);
  const tiles = Array.from({ length: cols * rowsN }, (_, i) => ({
    dx: (rand() - 0.5) * 420,
    dy: (rand() - 0.5) * 300,
    rot: (rand() - 0.5) * 130,
    delay: rand() * 40,
  }));
  const cycle = (frame % 300) / 300; // reassemble -> hold -> scatter slightly
  const k = cycle < 0.45 ? interpolate(cycle, [0, 0.45], [0, 1]) : cycle < 0.8 ? 1 : interpolate(cycle, [0.8, 1], [1, 0.25]);
  return (
    <div style={{ position: "absolute", left, top, width: W, height: rowsN * (cell + gap) }}>
      {tiles.map((t, i) => {
        const x = (i % cols) * (cell + gap), y = Math.floor(i / cols) * (cell + gap);
        const kk = clamp01(k * 1.4 - t.delay / 60);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + t.dx * (1 - kk),
              top: y + t.dy * (1 - kk),
              width: cell,
              height: cell,
              borderRadius: 18,
              background: i % 3 === 0 ? cfg.accent : "#1B2766",
              border: "3px solid #46589F",
              transform: `rotate(${t.rot * (1 - kk)}deg)`,
              opacity: 0.55 + 0.45 * kk,
              boxShadow: "0 10px 26px rgba(0,0,0,.4)",
            }}
          />
        );
      })}
      <div style={{ position: "absolute", left: 0, top: rowsN * (cell + gap) + 26, width: long ? 920 : undefined, fontFamily: FONT, fontWeight: 700, fontSize: long ? 30 : 34, color: "#C7D2FE" }}>
        🧩 Potongan ingatan disusun ulang setiap kali diingat
      </div>
    </div>
  );
};

// ---------- wave bars: REM sleep / music (seg-07, seg-14) ----------
export const Wave: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short" }> = ({ cfg, seg, layout }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const long = layout === "long";
  const n = 42, bw = long ? 30 : 24, gap = long ? 13 : 12;
  const W = n * (bw + gap);
  const left = long ? 110 : (width - W) / 2;
  const top = long ? 550 : 1180;
  const music = seg === 14;
  return (
    <div style={{ position: "absolute", left, top }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap, height: 240 }}>
        {Array.from({ length: n }, (_, i) => {
          const h = 40 + 165 * Math.abs(Math.sin(frame * (music ? 0.16 : 0.09) + i * 0.55) * Math.sin(i * 0.3 + frame * 0.02));
          return <div key={i} style={{ width: bw, height: h, borderRadius: 10, background: `linear-gradient(180deg, ${cfg.accent}, #2B3A8F)`, boxShadow: `0 0 18px ${cfg.accent}44` }} />;
        })}
      </div>
      <div style={{ marginTop: 30, fontFamily: FONT, fontWeight: 700, fontSize: long ? 32 : 36, color: "#C7D2FE" }}>
        {music ? "🎵 Lagu favorit = hadiah kimia untuk otak" : "🌙 Mata bergerak cepat, otak bekerja lembur"}
      </div>
    </div>
  );
};

// ---------- gauge: battery / oxygen ring (seg-16, seg-23) ----------
export const Gauge: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short" }> = ({ cfg, seg, layout }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const size = long ? 430 : 470;
  const left = long ? 130 : 90;
  const top = long ? 480 : 980;
  const R = 180, C = 2 * Math.PI * R;
  const frac = seg === 16
    ? interpolate(frame % 420, [0, 330], [1, 0.13], { extrapolateRight: "clamp" })
    : interpolate(frame % 360, [0, 300], [1, 0.3], { extrapolateRight: "clamp" });
  const pct = Math.round(frac * 100);
  return (
    <div style={{ position: "absolute", left, top, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 430 430">
        <circle cx={215} cy={215} r={R} fill="none" stroke="#263274" strokeWidth={34} />
        <circle
          cx={215} cy={215} r={R} fill="none" stroke={frac < 0.3 ? "#F87171" : cfg.accent} strokeWidth={34}
          strokeDasharray={`${C * frac} ${C}`} strokeLinecap="round" transform="rotate(-90 215 215)"
          style={{ filter: `drop-shadow(0 0 16px ${cfg.accent})` }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
        <div style={{ fontSize: long ? 104 : 112, fontWeight: 800, color: "#fff" }}>{pct}%</div>
        <div style={{ fontSize: long ? 28 : 32, fontWeight: 700, color: "#C7D2FE", letterSpacing: 2 }}>{seg === 16 ? "ENERGI OTAK" : "OKSIGEN OTAK"}</div>
      </div>
    </div>
  );
};

// ---------- optical illusion (seg-20) ----------
export const Illusion: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const long = layout === "long";
  const W = long ? 1150 : 1120;
  const left = long ? 110 : (width - W) / 2;
  const top = long ? 490 : 1150;
  const showEqual = (frame % 300) > 210;
  const line = (y: number, flip: boolean) => (
    <g>
      <line x1={120} y1={y} x2={W - 120} y2={y} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
      <polyline points={flip ? `${120},${y} ${190},${y - 42} ${190},${y + 42} ${120},${y}` : `${120},${y} ${52},${y - 42} ${52},${y + 42} ${120},${y}`} fill="none" stroke={cfg.accent} strokeWidth={9} />
      <polyline points={flip ? `${W - 120},${y} ${W - 190},${y - 42} ${W - 190},${y + 42} ${W - 120},${y}` : `${W - 120},${y} ${W - 52},${y - 42} ${W - 52},${y + 42} ${W - 120},${y}`} fill="none" stroke={cfg.accent} strokeWidth={9} />
    </g>
  );
  return (
    <div style={{ position: "absolute", left, top }}>
      <svg width={W} height={330}>
        {line(80, false)}
        {line(230, true)}
        {showEqual && <rect x={108} y={30} width={W - 216} height={270} fill="none" stroke="#34D399" strokeWidth={4} strokeDasharray="14 10" rx={18} />}
      </svg>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: long ? 38 : 42, color: showEqual ? "#34D399" : "#C7D2FE" }}>
        {showEqual ? "✔ KEDUA GARIS SAMA PANJANG" : "Garis mana yang lebih panjang?"}
      </div>
    </div>
  );
};

// ---------- venn: emotion = physical pain (seg-15) ----------
export const Venn: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const size = long ? 400 : 430;
  const left = long ? 150 : 110;
  const top = long ? 500 : 1010;
  const pulse = 0.85 + 0.15 * Math.sin(frame * 0.08);
  const circle = (cx: number, color: string, label: string, sub: string) => (
    <g>
      <circle cx={cx} cy={size / 2} r={size / 2 - 8} fill={color} opacity={0.42} style={{ mixBlendMode: "screen" }} />
      <text x={cx} y={size / 2 - 6} textAnchor="middle" fill="#fff" fontFamily={FONT} fontWeight={800} fontSize={40}>{label}</text>
      <text x={cx} y={size / 2 + 38} textAnchor="middle" fill="#E0E7FF" fontFamily={FONT} fontWeight={600} fontSize={25}>{sub}</text>
    </g>
  );
  return (
    <div style={{ position: "absolute", left, top, transform: `scale(${pulse})`, transformOrigin: "center" }}>
      <svg width={size * 1.62} height={size}>
        {circle(size / 2, "#F472B6", "SAKIT HATI", "penolakan · kehilangan")}
        {circle(size * 1.12, cfg.accent, "SAKIT FISIK", "luka · pukulan")}
      </svg>
    </div>
  );
};

// ---------- body map: tickle shield / phantom limb (seg-19, seg-21) ----------
export const BodyMap: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short" }> = ({ cfg, seg, layout }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const left = long ? 210 : 170;
  const top = long ? 370 : 900;
  const S = long ? 470 : 560;
  const phantom = seg === 21;
  const glow = 0.45 + 0.4 * Math.sin(frame * 0.1);
  const handX = phantom ? 330 : 300 + Math.sin(frame * 0.05) * 26;
  return (
    <div style={{ position: "absolute", left, top }}>
      <svg width={S} height={S} viewBox="0 0 560 560">
        <circle cx={280} cy={86} r={58} fill="#1B2766" stroke="#5B7FFF" strokeWidth={4} />
        <path d="M280 150 C214 150 196 210 200 300 L206 470 C207 506 240 520 254 486 L262 380 L270 520 C272 556 306 556 308 520 L316 380 L324 486 C338 520 371 506 372 470 L378 300 C382 210 346 150 280 150 Z" fill="#1B2766" stroke="#5B7FFF" strokeWidth={4} />
        {/* highlighted hand */}
        <circle cx={handX} cy={470} r={44} fill={cfg.accent} opacity={phantom ? glow : 0.3} />
        <circle cx={handX} cy={470} r={44 + (frame % 60) * 0.9} fill="none" stroke={cfg.accent} strokeWidth={3} opacity={Math.max(0, 0.8 - (frame % 60) / 70)} />
        {!phantom && (
          <g transform={`translate(${handX + 66},430)`}>
            <path d="M0 -38 L34 -20 L34 22 C34 48 18 62 0 70 C-18 62 -34 48 -34 22 L-34 -20 Z" fill="#0B1030" stroke="#34D399" strokeWidth={5} />
            <text x={0} y={26} textAnchor="middle" fontSize={40} fill="#34D399" fontFamily={FONT} fontWeight={800}>✕</text>
          </g>
        )}
      </svg>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: long ? 30 : 34, color: "#C7D2FE", marginTop: 6, width: long ? 900 : 560, marginLeft: long ? -215 : 0, textAlign: "center" }}>
        {phantom ? "🗺️ Peta tubuh di otak tetap menyala" : "🛡️ Otak tahu itu sentuhanmu — sensasi diredam"}
      </div>
    </div>
  );
};

// ---------- scent stream (seg-22) ----------
export const Scent: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const long = layout === "long";
  const W = long ? 1250 : 1150;
  const H = 340;
  const left = long ? 100 : (width - W) / 2;
  const top = long ? 520 : 1130;
  const pathY = (x: number) => H / 2 - Math.sin(x / 190) * 66 - x * 0.045;
  return (
    <div style={{ position: "absolute", left, top }}>
      <svg width={W} height={H}>
        {Array.from({ length: 26 }, (_, i) => {
          const x = ((frame * 5.2 + i * 52) % (W - 60)) + 10;
          const y = pathY(x) + Math.sin(frame * 0.1 + i) * 9;
          return <circle key={i} cx={x} cy={y} r={6 + (i % 4)} fill={cfg.accent} opacity={0.35 + 0.55 * (x / W)} />;
        })}
        <text x={16} y={56} fill="#fff" fontFamily={FONT} fontWeight={800} fontSize={44}>👃 AROMA</text>
        <text x={W - 16} y={56} textAnchor="end" fill="#F472B6" fontFamily={FONT} fontWeight={800} fontSize={44}>❤️ EMOSI & INGATAN</text>
        <text x={W / 2} y={H - 18} textAnchor="middle" fill="#C7D2FE" fontFamily={FONT} fontWeight={700} fontSize={29}>tanpa pos pemeriksaan — langsung sampai</text>
      </svg>
    </div>
  );
};

// ---------- age progress (seg-25) ----------
export const AgeBar: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const long = layout === "long";
  const W = long ? 1250 : 1150;
  const left = long ? 100 : (width - W) / 2;
  const top = long ? 620 : 1180;
  const age = interpolate(frame, [fps * 0.5, fps * 3.4], [0, 25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pct = (age / 30) * 100;
  return (
    <div style={{ position: "absolute", left, top, width: W, fontFamily: FONT }}>
      <div style={{ display: "flex", justifyContent: "space-between", color: "#C7D2FE", fontWeight: 700, fontSize: long ? 28 : 32, marginBottom: 14 }}>
        <span>BAYI</span><span>REMAJA</span><span style={{ color: cfg.accent }}>±25 THN ✔</span><span>30</span>
      </div>
      <div style={{ height: long ? 54 : 62, background: "#1B2766", borderRadius: 999, border: "3px solid #46589F", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg,#5B7FFF,${cfg.accent})`, borderRadius: 999 }} />
      </div>
      <div style={{ marginTop: 22, color: "#fff", fontWeight: 800, fontSize: long ? 44 : 48 }}>
        Usia otak: {Math.floor(age)} tahun — masih dibangun 🧱
      </div>
    </div>
  );
};

// ---------- breathing circle (seg-26) ----------
export const Breathe: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const size = long ? 470 : 500;
  const left = long ? 170 : 120;
  const top = long ? 470 : 990;
  const ph = (Math.sin(frame * 0.028) + 1) / 2;
  return (
    <div style={{ position: "absolute", left, top, width: size, height: size }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: `4px solid ${cfg.accent}`,
            transform: `scale(${0.45 + ph * 0.5 - i * 0.13})`,
            opacity: 0.75 - i * 0.2,
            boxShadow: `0 0 34px ${cfg.accent}33 inset`,
          }}
        />
      ))}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: long ? 40 : 44, color: "#fff" }}>
        {ph > 0.5 ? "TARIK NAPAS" : "HEMBUSKAN"}
      </div>
    </div>
  );
};

// ---------- brain vs computer (seg-27) ----------
export const ChipVsBrain: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const long = layout === "long";
  const cardW = long ? 520 : 520;
  const gap = 60;
  const totalW = cardW * 2 + gap;
  const left = long ? 100 : (width - totalW) / 2;
  const top = long ? 540 : 1060;
  const rows = [
    { t: "Hitung cepat", pc: true, brain: true },
    { t: "Belajar & beradaptasi", pc: false, brain: true },
    { t: "Merasakan emosi", pc: false, brain: true },
    { t: "Super hemat energi", pc: false, brain: true },
  ];
  const card = (title: string, icon: string, isBrain: boolean, x: number) => (
    <div style={{ position: "absolute", left: x, top: 0, width: cardW, background: "#101A45", border: `4px solid ${isBrain ? cfg.accent : "#46589F"}`, borderRadius: 24, padding: "20px 28px", fontFamily: FONT }}>
      <div style={{ fontSize: long ? 36 : 40, fontWeight: 800, color: "#fff", marginBottom: 12 }}>{icon} {title}</div>
      {rows.map((r, i) => {
        const on = frame > fps * (0.7 + i * 0.55);
        const ok = isBrain ? r.brain : r.pc;
        return (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderTop: "2px solid #263274", opacity: on ? 1 : 0.25 }}>
            <span style={{ color: "#E0E7FF", fontWeight: 600, fontSize: long ? 27 : 30 }}>{r.t}</span>
            <span style={{ fontWeight: 800, fontSize: long ? 30 : 34, color: ok ? "#34D399" : "#F87171" }}>{ok ? "✔" : "✕"}</span>
          </div>
        );
      })}
    </div>
  );
  return (
    <div style={{ position: "absolute", left, top, width: totalW, height: 430 }}>
      {card("KOMPUTER", "💻", false, 0)}
      {card("OTAKMU", "🧠", true, cardW + gap)}
    </div>
  );
};

// ---------- face scan / empathy (seg-10, seg-18) ----------
export const FaceScan: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short" }> = ({ cfg, seg, layout }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const size = long ? 380 : 470;
  const left = long ? 170 : 130;
  const top = long ? 455 : 1010;
  const scanY = ((frame * 3.4) % (size + 80)) - 40;
  const corner = (x: number, y: number, dx: number, dy: number) => (
    <path d={`M${x + dx * 64},${y} L${x},${y} L${x},${y + dy * 64}`} fill="none" stroke={cfg.accent} strokeWidth={9} strokeLinecap="round" />
  );
  return (
    <div style={{ position: "absolute", left, top }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2 - 26} r={size * 0.31} fill="#1B2766" stroke="#5B7FFF" strokeWidth={4} />
        <circle cx={size / 2 - 52} cy={size / 2 - 44} r={13} fill="#fff" />
        <circle cx={size / 2 + 52} cy={size / 2 - 44} r={13} fill="#fff" />
        <path d={`M${size / 2 - 56} ${size / 2 + 52} Q${size / 2} ${size / 2 + 96} ${size / 2 + 56} ${size / 2 + 52}`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
        <path d={`M${size / 2 - 120} ${size - 66} C${size / 2 - 90} ${size / 2 + 118} ${size / 2 + 90} ${size / 2 + 118} ${size / 2 + 120} ${size - 66}`} fill="#1B2766" stroke="#5B7FFF" strokeWidth={4} />
        {corner(6, 6, 1, 1)}{corner(size - 6, 6, -1, 1)}{corner(6, size - 6, 1, -1)}{corner(size - 6, size - 6, -1, -1)}
        <rect x={14} y={scanY} width={size - 28} height={6} fill={cfg.accent} opacity={0.9} style={{ filter: `drop-shadow(0 0 12px ${cfg.accent})` }} />
      </svg>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: long ? 30 : 34, color: "#C7D2FE", width: long ? 700 : size, marginLeft: long ? -160 : 0, textAlign: "center", marginTop: 8 }}>
        {seg === 10 ? "👁️ Mata · hidung · mulut dibaca sekaligus" : "🙂 Senyum tertahan pun terbaca"}
      </div>
    </div>
  );
};

// ---------- nose ignored (seg-12) ----------
export const Nose: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const long = layout === "long";
  const W = long ? 980 : 1040;
  const H = long ? 380 : 430;
  const left = long ? 110 : (width - W) / 2;
  const top = long ? 490 : 1100;
  const noseOpacity = frame % 300 < 70 ? 0.95 : 0.13; // noticed briefly, then filtered out
  return (
    <div style={{ position: "absolute", left, top, width: W, height: H, borderRadius: 28, border: "4px dashed #46589F", background: "rgba(16,24,66,.55)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: "50%", bottom: -30, transform: "translateX(-50%)", opacity: noseOpacity }}>
        <svg width={300} height={240} viewBox="0 0 300 240">
          <path d="M150 8 C176 66 196 128 214 178 C224 208 196 226 150 226 C104 226 76 208 86 178 C104 128 124 66 150 8 Z" fill="#F2C49B" stroke="#B97F4E" strokeWidth={5} />
          <ellipse cx={112} cy={188} rx={17} ry={11} fill="#8A5A2E" />
          <ellipse cx={188} cy={188} rx={17} ry={11} fill="#8A5A2E" />
        </svg>
      </div>
      <div style={{ position: "absolute", top: 22, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: long ? 32 : 36, color: noseOpacity > 0.5 ? "#FBBF24" : "#C7D2FE" }}>
        {noseOpacity > 0.5 ? "👃 SADAR? ITU HIDUNGMU" : "PANDANGANMU — hidung sudah disaring otak"}
      </div>
    </div>
  );
};

// ---------- scene switch ----------
export const SceneVisual: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short" }> = ({ cfg, seg, layout }) => {
  switch (cfg.template) {
    case "signal": return <SignalPath cfg={cfg} layout={layout} />;
    case "bars": return <Bars cfg={cfg} layout={layout} />;
    case "brain": return <BrainMap cfg={cfg} layout={layout} />;
    case "blocks": return <Blocks cfg={cfg} layout={layout} />;
    case "wave": return <Wave cfg={cfg} seg={seg} layout={layout} />;
    case "gauge": return <Gauge cfg={cfg} seg={seg} layout={layout} />;
    case "illusion": return <Illusion cfg={cfg} layout={layout} />;
    case "venn": return <Venn cfg={cfg} layout={layout} />;
    case "bodymap": return <BodyMap cfg={cfg} seg={seg} layout={layout} />;
    case "scent": return <Scent cfg={cfg} layout={layout} />;
    case "agebar": return <AgeBar cfg={cfg} layout={layout} />;
    case "breathe": return <Breathe cfg={cfg} layout={layout} />;
    case "chip": return <ChipVsBrain cfg={cfg} layout={layout} />;
    case "facescan": return <FaceScan cfg={cfg} seg={seg} layout={layout} />;
    case "nose": return <Nose cfg={cfg} layout={layout} />;
    default: return null; // "network" handled by foreground NeuronField in the composition
  }
};

export { AbsoluteFill };
