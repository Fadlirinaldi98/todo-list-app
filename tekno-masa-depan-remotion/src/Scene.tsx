import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT } from "./fonts";
import type { SegCfg } from "./config";

// Deterministic pseudo-random from a seed (stable across renders).
const rnd = (seed: number) => {
  let s = seed * 2654435761 % 4294967296;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ---------- animated circuit-trace background (all scenes) ----------
export const CircuitField: React.FC<{ seed: number; accent: string; opacity: number }> = ({ seed, accent, opacity }) => {
  const frame = useCurrentFrame();
  const r = rnd(seed);
  const traces: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const y = 60 + r() * 880;
    const x1 = r() * 300;
    const x2 = x1 + 260 + r() * 420;
    const bend = (r() - 0.5) * 160;
    const speed = 0.004 + r() * 0.01;
    const off = (frame * speed + r()) % 1;
    const px = x1 + (x2 - x1) * off;
    traces.push(
      <g key={i} opacity={0.5}>
        <path d={`M ${x1} ${y} L ${x1 + (x2 - x1) / 2} ${y} L ${x1 + (x2 - x1) / 2} ${y + bend} L ${x2} ${y + bend}`} stroke={accent} strokeWidth={2.5} fill="none" opacity={0.35} />
        <circle cx={x2} cy={y + bend} r={6} fill={accent} opacity={0.7} />
        <circle cx={px} cy={off < 0.5 ? y : y + bend} r={7} fill="#FFFFFF" opacity={0.9} />
      </g>
    );
  }
  return (
    <svg viewBox="0 0 1600 1000" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity }} preserveAspectRatio="xMidYMid slice">
      {traces}
    </svg>
  );
};

// ---------- shared bits ----------
const SvgWrap: React.FC<{ layout: "long" | "short"; children: React.ReactNode }> = ({ layout, children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: layout === "long" ? 150 : 400, display: "flex", justifyContent: "center" }}>
    <svg viewBox="0 0 1000 760" style={{ width: layout === "long" ? 1060 : 1300, height: layout === "long" ? 806 : 988 }} preserveAspectRatio="xMidYMid meet">
      {children}
    </svg>
  </div>
);

// ---------- per-template visuals (all animated, frame-driven) ----------
const Visual: React.FC<{ cfg: SegCfg; seg: number; dur: number }> = ({ cfg, seg, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = dur > 0 ? frame / dur : 0; // segment progress 0..1
  const acc = cfg.accent;
  const r = rnd(seg * 131 + 7);
  const t = cfg.template;

  if (t === "dish") {
    const grow = clamp01(frame / (fps * 2.2));
    const dots = Array.from({ length: 26 }, (_, i) => {
      const a = r() * Math.PI * 2, rad = 60 + r() * 190;
      const die = clamp01((p - 0.35 - r() * 0.3) * 3);
      return <circle key={i} cx={500 + Math.cos(a) * rad} cy={380 + Math.sin(a) * rad * 0.82} r={9 - die * 6} fill={acc} opacity={0.85 - die * 0.75} />;
    });
    return (<>
      <circle cx={500} cy={380} r={290} fill="#0E1B3D" stroke={acc} strokeWidth={5} />
      <circle cx={500} cy={380} r={250} fill="#12234D" />
      <circle cx={430} cy={330} r={150 * grow} fill="#7CFC9A" opacity={0.75} />
      <circle cx={560} cy={450} r={95 * grow} fill="#5AD97E" opacity={0.6} />
      {dots}
    </>);
  }
  if (t === "waves") {
    const rings = [0, 1, 2, 3, 4].map((i) => {
      const ph = (frame / (fps * 1.6) + i / 5) % 1;
      return <circle key={i} cx={330} cy={380} r={30 + ph * 300} fill="none" stroke={acc} strokeWidth={6} opacity={(1 - ph) * 0.85} />;
    });
    return (<>
      <circle cx={330} cy={380} r={52} fill={acc} />
      <circle cx={330} cy={380} r={26} fill="#fff" />
      {rings}
      <circle cx={790} cy={380} r={64} fill="none" stroke="#fff" strokeWidth={7} />
      <circle cx={790} cy={380} r={30 + Math.sin(frame / 6) * 6} fill={acc} opacity={0.9} />
    </>);
  }
  if (t === "stack") {
    const layers = Array.from({ length: 12 }, (_, i) => {
      const on = clamp01((p * 14 - i) * 2);
      const wdt = 560 - i * 18;
      return <rect key={i} x={500 - wdt / 2} y={640 - i * 44} width={wdt} height={34} rx={10} fill={i % 2 ? acc : "#fff"} opacity={0.25 + on * 0.75} transform={`translate(0 ${(1 - on) * -26})`} />;
    });
    return <>{layers}<rect x={210} y={668} width={580} height={14} rx={7} fill="#FFFFFF" opacity={0.5} /></>;
  }
  if (t === "lock") {
    const slide = spring({ frame, fps, config: { damping: 18, stiffness: 60 } });
    const hooks = Array.from({ length: 9 }, (_, i) => (
      <path key={i} d={`M ${300 + i * 44} 300 q 22 -34 44 0`} stroke={acc} strokeWidth={9} fill="none" />
    ));
    const loops = Array.from({ length: 9 }, (_, i) => (
      <ellipse key={i} cx={322 + i * 44} cy={470} rx={17} ry={30} stroke="#fff" strokeWidth={8} fill="none" />
    ));
    return (<>
      <g transform={`translate(0 ${-70 + slide * 70})`}>{hooks}</g>
      <g transform={`translate(0 ${70 - slide * 70})`}>{loops}</g>
      <text x={500} y={600} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill={acc} opacity={slide}>TERKUNCI!</text>
    </>);
  }
  if (t === "pot") {
    const hard = clamp01((p - 0.3) * 2);
    return (<>
      <path d="M 300 300 L 700 300 L 660 560 Q 500 610 340 560 Z" fill="#1B2A52" stroke={acc} strokeWidth={6} />
      <ellipse cx={500} cy={330} rx={165} ry={58} fill={`rgb(${Math.round(90 + hard * 120)},${Math.round(70 + hard * 60)},60)`} />
      {[0, 1, 2, 3].map((i) => (<path key={i} d={`M ${400 + i * 66} 640 q 16 -44 0 -76 q 30 30 14 76`} fill="#FF9F43" opacity={0.65 + 0.3 * Math.sin(frame / 5 + i)} />))}
      <path d="M 250 300 L 750 300" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
    </>);
  }
  if (t === "burst") {
    const sparks = Array.from({ length: 30 }, (_, i) => {
      const a = (i / 30) * Math.PI * 2 + r();
      const rad = 60 + ((frame * 3.4 + i * 37) % 300);
      const op = Math.max(0, 1 - rad / 330);
      return <circle key={i} cx={500 + Math.cos(a) * rad} cy={380 + Math.sin(a) * rad} r={6 + (i % 3) * 3} fill={i % 3 ? acc : "#fff"} opacity={op} />;
    });
    return (<><circle cx={500} cy={380} r={54 + Math.sin(frame / 7) * 7} fill={acc} />{sparks}</>);
  }
  if (t === "notes") {
    const cols = ["#FFE066", "#FFD43B", "#FFF3BF"];
    const notes = Array.from({ length: 6 }, (_, i) => {
      const on = spring({ frame: Math.max(0, frame - i * 9), fps, config: { damping: 14, stiffness: 130 } });
      const x = 250 + (i % 3) * 210, y = 200 + Math.floor(i / 3) * 250;
      return (<g key={i} transform={`translate(${x} ${y}) rotate(${(i % 3 - 1) * 5}) scale(${on})`} opacity={on}>
        <rect x={-80} y={-80} width={160} height={160} rx={10} fill={cols[i % 3]} />
        <rect x={-52} y={-34} width={104} height={13} rx={6} fill="#5C4A12" opacity={0.55} />
        <rect x={-52} y={2} width={84} height={13} rx={6} fill="#5C4A12" opacity={0.4} />
        <rect x={-52} y={38} width={94} height={13} rx={6} fill="#5C4A12" opacity={0.3} />
      </g>);
    });
    return <>{notes}</>;
  }
  if (t === "scan") {
    const beamX = 240 + ((frame * 7) % 520);
    const bones = [0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M ${350 + i * 14} ${240 + i * 86} q 90 26 150 6`} stroke="#BFEFFF" strokeWidth={13} fill="none" strokeLinecap="round" opacity={beamX > 380 + i * 20 ? 0.95 : 0.15} />
    ));
    return (<>
      <rect x={240} y={140} width={520} height={500} rx={26} fill="#0A1430" stroke={acc} strokeWidth={5} />
      {bones}
      <rect x={beamX} y={140} width={16} height={500} fill={acc} opacity={0.85} />
      <rect x={beamX - 60} y={140} width={60} height={500} fill={acc} opacity={0.16} />
    </>);
  }
  if (t === "fall") {
    const parts = Array.from({ length: 34 }, (_, i) => {
      const x = 380 + r() * 240;
      const y = 130 + ((frame * (2 + r() * 3) + i * 61) % 380);
      return <circle key={i} cx={x} cy={y} r={5 + r() * 6} fill={i % 4 ? "#fff" : acc} opacity={0.85} />;
    });
    return (<>
      <path d="M 360 120 L 640 120 L 610 300 L 390 300 Z" fill="none" stroke={acc} strokeWidth={6} />
      {parts}
      <path d="M 340 520 L 660 520 L 620 640 L 380 640 Z" fill="#22335F" stroke="#fff" strokeWidth={4} />
      <rect x={372} y={560} width={256} height={66} rx={12} fill={acc} opacity={0.55 + p * 0.4} />
    </>);
  }
  if (t === "fizz") {
    const bub = Array.from({ length: 26 }, (_, i) => {
      const x = 430 + r() * 140;
      const y = 620 - ((frame * (1.6 + r() * 2.4) + i * 83) % 400);
      return <circle key={i} cx={x} cy={y} r={4 + r() * 8} fill="#fff" opacity={0.55} />;
    });
    return (<>
      <path d="M 440 120 L 560 120 L 560 210 Q 620 260 620 380 L 620 560 Q 620 660 500 660 Q 380 660 380 560 L 380 380 Q 380 260 440 210 Z" fill="#3D0C11" stroke={acc} strokeWidth={6} />
      {bub}
      <rect x={428} y={96} width={144} height={30} rx={8} fill={acc} />
    </>);
  }
  if (t === "bounce") {
    const ph = (frame % 46) / 46;
    const by = Math.abs(Math.sin(ph * Math.PI)) * -190;
    const squash = 1 - Math.abs(Math.cos(ph * Math.PI)) * 0.22;
    const stretch = clamp01((p - 0.55) * 3);
    return (<>
      <ellipse cx={500} cy={640} rx={170} ry={26} fill="#000" opacity={0.35} />
      <g transform={`translate(500 ${470 + by}) scale(${1 + (1 - squash) * 0.6 + stretch * 0.5} ${squash - stretch * 0.25})`}>
        <circle r={120} fill={acc} opacity={0.92} />
        <circle cx={-38} cy={-30} r={20} fill="#fff" opacity={0.75} />
      </g>
    </>);
  }
  if (t === "bars") {
    const bars = Array.from({ length: 7 }, (_, i) => {
      const hgt = 120 + r() * 330 * clamp01(frame / (fps * (0.7 + i * 0.22)));
      const hero = i === 3;
      return (<g key={i}>
        <rect x={220 + i * 82} y={640 - hgt} width={56} height={hgt} rx={10} fill={hero ? acc : "#5B6B96"} opacity={hero ? 1 : 0.6} />
        {hero && <circle cx={248 + i * 82} cy={640 - hgt - 34} r={13 + Math.sin(frame / 6) * 3} fill="#fff" />}
      </g>);
    });
    return <>{bars}<rect x={180} y={640} width={640} height={12} rx={6} fill="#fff" opacity={0.55} /></>;
  }
  if (t === "ecg") {
    const pts: string[] = [];
    for (let x = 0; x <= 760; x += 10) {
      const ph = ((x + frame * 9) % 190) / 190;
      let y = 380;
      if (ph > 0.42 && ph < 0.5) y = 380 - (ph - 0.42) * 1500;
      else if (ph >= 0.5 && ph < 0.56) y = 260 + (ph - 0.5) * 2600;
      else if (ph >= 0.56 && ph < 0.62) y = 416 - (ph - 0.56) * 600;
      pts.push(`${120 + x},${Math.round(y)}`);
    }
    return (<>
      <polyline points={pts.join(" ")} fill="none" stroke={acc} strokeWidth={8} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 14px ${acc})` }} />
      <line x1={120} y1={380} x2={880} y2={380} stroke="#fff" strokeWidth={2} opacity={0.25} />
    </>);
  }
  if (t === "radar") {
    const ang = (frame * 2.6) % 360;
    const blips = [0, 1, 2, 3, 4].map((i) => {
      const a = r() * Math.PI * 2, rad = 90 + r() * 190;
      const diff = ((ang - (a * 180) / Math.PI) % 360 + 360) % 360;
      return <circle key={i} cx={500 + Math.cos(a) * rad} cy={380 + Math.sin(a) * rad} r={11} fill="#fff" opacity={Math.max(0.12, 1 - diff / 200)} />;
    });
    return (<>
      {[110, 190, 270].map((rr) => (<circle key={rr} cx={500} cy={380} r={rr} fill="none" stroke={acc} strokeWidth={3} opacity={0.5} />))}
      <path d={`M 500 380 L ${500 + 270 * Math.cos((ang * Math.PI) / 180)} ${380 + 270 * Math.sin((ang * Math.PI) / 180)}`} stroke={acc} strokeWidth={7} />
      <circle cx={500} cy={380} r={14} fill={acc} />{blips}
    </>);
  }
  if (t === "crack") {
    const cr = clamp01((p - 0.35) * 3);
    return (<>
      <path d="M 430 130 L 570 130 L 570 240 Q 640 320 640 470 Q 640 640 500 640 Q 360 640 360 470 Q 360 320 430 240 Z" fill="#16264E" stroke={acc} strokeWidth={6} />
      <g stroke="#BFEFFF" strokeWidth={4} opacity={cr} fill="none">
        <path d="M 500 300 L 450 380 L 480 430 L 420 520" />
        <path d="M 450 380 L 540 420 L 520 500" />
        <path d="M 500 300 L 570 370" />
      </g>
      <rect x={400} y={96} width={200} height={36} rx={9} fill={acc} />
    </>);
  }
  if (t === "flame") {
    const fl = 1 + Math.sin(frame / 4) * 0.13 + Math.sin(frame / 9) * 0.06;
    return (<>
      <rect x={330} y={470} width={340} height={34} rx={17} fill="#8D5A2B" transform="rotate(-24 500 490)" />
      <circle cx={618} cy={368} r={30} fill="#5C4A12" />
      <g transform={`translate(618 330) scale(${fl})`}>
        <path d="M 0 30 Q 44 -30 18 -96 Q 54 -44 30 6 Q 66 -20 44 44 Q 20 84 0 62 Q -22 84 -44 40 Q -58 -6 -26 -34 Q -40 -70 -8 -98 Q -14 -40 0 30Z" fill="#FF9F43" />
        <path d="M 0 44 Q 22 6 8 -34 Q 30 2 18 40 Q 8 62 0 52Z" fill="#FFE066" />
      </g>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ph = (frame * 5 + i * 41) % 130;
        return <circle key={i} cx={618 + Math.sin(i * 7) * 44} cy={360 - ph} r={4} fill="#FFD43B" opacity={Math.max(0, 1 - ph / 130)} />;
      })}
    </>);
  }
  if (t === "tube") {
    const flick = 0.82 + 0.18 * Math.abs(Math.sin(frame / 11)) + (frame % 97 < 3 ? -0.3 : 0);
    return (<>
      <rect x={170} y={290} width={660} height={150} rx={75} fill="none" stroke={acc} strokeWidth={16} opacity={flick} style={{ filter: `drop-shadow(0 0 30px ${acc})` }} />
      <rect x={170} y={290} width={660} height={150} rx={75} fill="none" stroke="#fff" strokeWidth={4} opacity={0.7 * flick} />
      <text x={500} y={392} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={72} fill={acc} opacity={flick}>NEON</text>
    </>);
  }
  if (t === "plate") {
    const dev = clamp01(p * 1.4);
    return (<>
      <rect x={250} y={130} width={500} height={500} rx={18} fill={`rgb(${Math.round(24 + dev * 40)},${Math.round(32 + dev * 46)},${Math.round(58 + dev * 60)})`} stroke={acc} strokeWidth={6} />
      <g opacity={dev}>
        <rect x={330} y={230} width={340} height={220} rx={8} fill="none" stroke="#DCE9FF" strokeWidth={9} />
        <line x1={500} y1={230} x2={500} y2={450} stroke="#DCE9FF" strokeWidth={7} />
        <line x1={330} y1={340} x2={670} y2={340} stroke="#DCE9FF" strokeWidth={7} />
        <circle cx={600} cy={540} r={34} fill="#FFE066" opacity={0.9} />
        <path d="M 300 630 L 420 520 L 520 590 L 610 520 L 700 630Z" fill="#9FB6E8" />
      </g>
    </>);
  }
  if (t === "network") {
    const nodes = [[250, 220], [750, 220], [250, 540], [750, 540], [500, 380]];
    const edges: [number, number][] = [[0, 4], [1, 4], [2, 4], [3, 4], [0, 1], [2, 3]];
    return (<>
      {edges.map(([a, b], i) => (<line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={acc} strokeWidth={4} opacity={0.55} />))}
      {edges.map(([a, b], i) => {
        const ph = (frame / (fps * 1.4) + i / edges.length) % 1;
        return <circle key={`p${i}`} cx={nodes[a][0] + (nodes[b][0] - nodes[a][0]) * ph} cy={nodes[a][1] + (nodes[b][1] - nodes[a][1]) * ph} r={9} fill="#fff" />;
      })}
      {nodes.map(([x, y], i) => (<g key={i}><rect x={x - 44} y={y - 32} width={88} height={64} rx={12} fill="#16264E" stroke={acc} strokeWidth={4} /><circle cx={x} cy={y} r={9 + Math.sin(frame / 6 + i) * 2} fill={acc} /></g>))}
    </>);
  }
  if (t === "orbit") {
    const sats = [0, 1, 2].map((i) => {
      const a = frame / (38 + i * 17) + i * 2.1;
      const x = 500 + Math.cos(a) * 300, y = 380 + Math.sin(a) * 210;
      return (<g key={i}>
        <line x1={500} y1={380} x2={x} y2={y} stroke={acc} strokeWidth={3} opacity={0.4 + 0.3 * Math.sin(frame / 8 + i)} />
        <rect x={x - 20} y={y - 13} width={40} height={26} rx={5} fill="#DCE9FF" />
        <rect x={x - 44} y={y - 9} width={20} height={18} fill={acc} /><rect x={x + 24} y={y - 9} width={20} height={18} fill={acc} />
      </g>);
    });
    return (<>
      <ellipse cx={500} cy={380} rx={300} ry={210} fill="none" stroke={acc} strokeWidth={3} opacity={0.4} />
      <circle cx={500} cy={380} r={105} fill="#1D4ED8" />
      <path d="M 420 330 Q 480 300 540 340 Q 590 372 560 420 Q 500 460 440 420 Q 405 385 420 330Z" fill="#34D399" opacity={0.85} />
      {sats}
      <path d="M 500 520 L 524 576 L 476 576Z" fill="#FFD43B" /><circle cx={500} cy={508} r={13} fill="#FFD43B" />
    </>);
  }
  if (t === "grid") {
    const cells = [];
    const N = seg === 27 ? 9 : 8;
    for (let gx = 0; gx < N; gx++) for (let gy = 0; gy < N; gy++) {
      const rr = rnd(seg * 977 + gx * 31 + gy * 57);
      const d = Math.hypot(gx - (N - 1) / 2, gy - (N - 1) / 2);
      const ripple = Math.abs(((frame / 26) % 6) - d) < 0.7;
      const on = seg === 27 ? rr() > 0.52 || (gx < 3 && gy < 3) || (gx > N - 4 && gy < 3) || (gx < 3 && gy > N - 4) : ripple;
      cells.push(<rect key={`${gx}-${gy}`} x={500 - (N * 62) / 2 + gx * 62 + 5} y={380 - (N * 62) / 2 + gy * 62 + 5} width={52} height={52} rx={9} fill={on ? acc : "#22335F"} opacity={on ? 0.95 : 0.5} />);
    }
    return <>{cells}</>;
  }
  // fallback: rising bars
  return <>{Array.from({ length: 6 }, (_, i) => { const g = clamp01(frame / (fps * (0.6 + i * 0.2))); return (<rect key={i} x={240 + i * 88} y={640 - (90 + i * 66) * g} width={58} height={(90 + i * 66) * g} rx={10} fill={acc} opacity={0.75} />); })}</>;
};

export const SceneVisual: React.FC<{ cfg: SegCfg; seg: number; dur: number; layout: "long" | "short" }> = ({ cfg, seg, dur, layout }) => (
  <SvgWrap layout={layout}>
    <Visual cfg={cfg} seg={seg} dur={dur} />
  </SvgWrap>
);

// ---------- big emphasis overlay ----------
export const BigOverlay: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!cfg.big) return null;
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const big = cfg.big;
  const num = big.kind === "count" ? Math.round(interpolate(frame, [0, Math.round(fps * 1.1)], [0, big.value], { extrapolateRight: "clamp" })) : null;
  const main = big.kind === "count" ? `${num}${big.suffix}` : big.text;
  const fs = layout === "long" ? (main.length > 14 ? 88 : 124) : main.length > 14 ? 82 : 112;
  return (
    <div style={{ position: "absolute", left: layout === "long" ? 90 : 0, right: layout === "long" ? undefined : 0, top: layout === "long" ? 596 : 1560, width: layout === "long" ? 1100 : undefined, textAlign: layout === "long" ? "left" : "center", transform: `scale(${0.7 + 0.3 * enter})`, opacity: enter, fontFamily: FONT }}>
      <div style={{ fontSize: fs, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.02, textShadow: `0 0 34px ${cfg.accent}, 0 6px 0 rgba(0,0,0,.45)` }}>{main}</div>
      <div style={{ marginTop: 12, fontSize: layout === "long" ? 36 : 40, fontWeight: 700, color: cfg.accent, letterSpacing: 1.5 }}>{big.label}</div>
    </div>
  );
};

// ---------- headline chip ----------
export const Headline: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short" }> = ({ cfg, seg, layout }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 15, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", top: layout === "long" ? 54 : 120, left: layout === "long" ? 72 : 64, right: layout === "short" ? 64 : undefined, transform: `translateX(${(1 - s) * -60}px)`, opacity: s, fontFamily: FONT }}>
      <div style={{ display: "inline-block", background: cfg.accent, color: "#0B1030", fontWeight: 800, fontSize: layout === "long" ? 25 : 30, padding: "6px 16px", borderRadius: 999, letterSpacing: 2 }}>FAKTA {seg} / 27</div>
      <div style={{ marginTop: 14, fontSize: layout === "long" ? 46 : 54, fontWeight: 800, color: "#fff", lineHeight: 1.12, maxWidth: 1250, textShadow: "0 4px 18px rgba(0,0,0,.65)" }}>{cfg.headline}</div>
    </div>
  );
};

// ---------- photo card (real-media insert, <=2% of runtime) ----------
// Long: seg-08 (xray) + seg-21 (arpanet), frames [300,420] each = 8s of 763s (~1.0%).
// Short: seg-08 only, frames [240,300] = 2s of 124.6s (~1.6%).
// Position HIGH (user 2026-12-06 22:44): bottom edge stays above subtitle zone.
const CARD_WINDOWS: Record<"long" | "short", Record<number, [number, number]>> = {
  long: { 8: [300, 420], 21: [300, 420] },
  short: { 8: [240, 300] },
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
  const w = long ? 560 : 860;
  const h = long ? 400 : 620;
  return (
    <div style={{ position: "absolute", right: long ? 80 : (width - w) / 2, bottom: long ? 300 : 820, width: w, height: h, borderRadius: 26, overflow: "hidden", border: `4px solid ${cfg.accent}`, boxShadow: `0 0 44px ${cfg.accent}66, 0 24px 60px rgba(0,0,0,.55)`, transform: `translateY(${(1 - s) * 70}px) scale(${0.94 + 0.06 * s})`, opacity: s * fadeOut }}>
      <Img src={staticFile(`img/${cfg.image}`)} style={{ width: "100%", height: "100%", objectFit: cfg.fit ?? "cover", backgroundColor: "#0A1430", transform: `scale(${breathe})` }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 62%, rgba(4,6,20,.55))" }} />
    </div>
  );
};
