import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Loop,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import data from "./data.json";
import "./fonts";
import { FONT } from "./fonts";

const PINK = "#ff5c8a";
const GOLD = "#ffd166";
const MINT = "#7bf1d3";
const WHITE = "#ffffff";

type Seg = (typeof data.segments)[number];
const segStart = (s: Seg) => Math.round(s.start * data.fps);
const segDur = (s: Seg) => Math.round(s.dur * data.fps);

// ---------- Background: animated gradient + rising particles + soft blobs ----------
const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const hue = interpolate(frame, [0, data.totalFrames], [0, 40]);
  const particles = Array.from({ length: 36 }, (_, i) => {
    const speed = 1.1 + (i % 5) * 0.45;
    const x = (i * 397) % 1440;
    const y = 2700 - ((frame * speed + i * 613) % 2900);
    const sway = Math.sin((frame + i * 40) / 26) * 22;
    const size = 5 + (i % 4) * 4;
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x + sway,
          top: y,
          width: size,
          height: size,
          borderRadius: "50%",
          background: i % 3 === 0 ? GOLD : i % 3 === 1 ? PINK : MINT,
          opacity: 0.35,
        }}
      />
    );
  });
  const blobA = {
    left: -260 + Math.sin(frame / 90) * 90,
    top: 120 + Math.cos(frame / 110) * 70,
  };
  const blobB = {
    right: -300 + Math.cos(frame / 100) * 100,
    bottom: 200 + Math.sin(frame / 120) * 80,
  };
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(165deg, hsl(${328 + hue} 62% 13%) 0%, hsl(${288 + hue} 55% 17%) 55%, hsl(${255 + hue} 50% 12%) 100%)`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: PINK,
          opacity: 0.16,
          filter: "blur(140px)",
          ...blobA,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1000,
          height: 1000,
          borderRadius: "50%",
          background: "#7b5cff",
          opacity: 0.15,
          filter: "blur(150px)",
          ...blobB,
        }}
      />
      {particles}
    </AbsoluteFill>
  );
};

// ---------- Shared bits ----------
const Chip: React.FC<{
  text: string;
  color?: string;
  delay: number;
  size?: number;
}> = ({ text, color = PINK, delay, size = 46 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 13, stiffness: 160 } });
  return (
    <div
      style={{
        transform: `scale(${Math.max(0, s)})`,
        background: color,
        color: "#22101c",
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: size,
        padding: "16px 34px",
        borderRadius: 999,
        boxShadow: "0 10px 34px rgba(0,0,0,0.35)",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

const BigLine: React.FC<{
  text: string;
  size?: number;
  color?: string;
  delay?: number;
  weight?: number;
}> = ({ text, size = 118, color = WHITE, delay = 0, weight = 800 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 130 } });
  const y = interpolate(s, [0, 1], [56, 0]);
  return (
    <div
      style={{
        transform: `translateY(${y}px)`,
        opacity: s,
        fontFamily: FONT,
        fontWeight: weight,
        fontSize: size,
        color,
        textAlign: "center",
        lineHeight: 1.08,
        textShadow: "0 6px 30px rgba(0,0,0,0.45)",
      }}
    >
      {text}
    </div>
  );
};

const Price: React.FC<{ size?: number; delay?: number }> = ({ size = 215, delay = 8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 11, stiffness: 120 } });
  const pulse = 1 + Math.sin(frame / 9) * 0.012;
  return (
    <div
      style={{
        transform: `scale(${Math.max(0, s) * pulse})`,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: size,
        color: GOLD,
        textAlign: "center",
        lineHeight: 1,
        textShadow: "0 10px 44px rgba(0,0,0,0.55)",
      }}
    >
      Rp29.000
    </div>
  );
};

const SceneWrap: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      justifyContent: "flex-start",
      alignItems: "center",
      paddingTop: 300,
      paddingLeft: 80,
      paddingRight: 80,
      gap: 44,
    }}
  >
    {children}
  </AbsoluteFill>
);

// ---------- Scenes (local frame inside each Sequence) ----------
const Scene: React.FC<{ id: number }> = ({ id }) => {
  const frame = useCurrentFrame();
  switch (id) {
    case 1:
      return (
        <SceneWrap>
          <BigLine text="STOP SCROLL!" size={138} color={PINK} />
          <BigLine text="KAOS V-NECK ADEM" size={104} delay={6} />
          <Price />
          <Chip text="CUMA SEGINI, BESTIE!" delay={34} color={GOLD} />
        </SceneWrap>
      );
    case 2: {
      const draw = interpolate(frame, [14, 44], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return (
        <SceneWrap>
          <BigLine text="KAOS WANITA" size={116} />
          <BigLine text="V-NECK" size={150} color={PINK} delay={5} />
          <svg width="520" height="380" viewBox="0 0 520 380">
            <path
              d="M170 40 L60 90 L105 190 L150 165 L150 340 L370 340 L370 165 L415 190 L460 90 L350 40 L260 95 Z"
              fill="rgba(255,255,255,0.08)"
              stroke={WHITE}
              strokeWidth="7"
              strokeLinejoin="round"
            />
            <polyline
              points="185,48 260,150 335,48"
              fill="none"
              stroke={GOLD}
              strokeWidth="13"
              strokeLinecap="round"
              strokeDasharray="330"
              strokeDashoffset={330 * (1 - draw)}
            />
          </svg>
          <div style={{ display: "flex", gap: 24 }}>
            <Chip text="BAKUL BAJU WANITA" delay={26} />
            <Chip text="DI SHOPEE" delay={40} color={MINT} />
          </div>
        </SceneWrap>
      );
    }
    case 3: {
      const stretch = 1 + Math.abs(Math.sin(frame / 16)) * 0.55;
      return (
        <SceneWrap>
          <BigLine text="BAHAN" size={110} />
          <BigLine text="STRETCHY" size={148} color={MINT} delay={5} />
          <div
            style={{
              width: 560 * stretch,
              height: 54,
              borderRadius: 27,
              background: `linear-gradient(90deg, ${PINK}, ${GOLD})`,
              boxShadow: "0 12px 40px rgba(0,0,0,0.4)",
            }}
          />
          <div style={{ display: "flex", gap: 22, flexWrap: "wrap", justifyContent: "center" }}>
            <Chip text="LENTUR" delay={24} />
            <Chip text="NGGAK KAKU" delay={38} color={GOLD} />
            <Chip text="NGGAK SESAK" delay={52} color={MINT} />
          </div>
        </SceneWrap>
      );
    }
    case 4:
      return (
        <SceneWrap>
          <BigLine text="ADEM!" size={210} color={MINT} />
          <BigLine text="NGGAK BIKIN GERAH" size={92} delay={8} />
          <div style={{ display: "flex", gap: 22 }}>
            <Chip text="DI RUMAH: ENAK" delay={28} />
            <Chip text="KELUAR: NYAMAN" delay={42} color={GOLD} />
          </div>
        </SceneWrap>
      );
    case 5:
      return (
        <SceneWrap>
          <BigLine text="GAMPANG" size={118} />
          <BigLine text="DIPADUKAN" size={118} color={PINK} delay={5} />
          <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "center" }}>
            <Chip text="PAKAI JEANS = SANTAI" delay={24} size={52} />
            <Chip text="PAKAI ROK = FEMININ" delay={40} color={GOLD} size={52} />
          </div>
        </SceneWrap>
      );
    case 6:
      return (
        <SceneWrap>
          <BigLine text="MASUK SEMUA" size={112} />
          <BigLine text="SUASANA" size={112} color={GOLD} delay={5} />
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 22,
              justifyContent: "center",
              maxWidth: 1150,
            }}
          >
            <Chip text="KULIAH" delay={22} />
            <Chip text="KERJA SANTAI" delay={34} color={MINT} />
            <Chip text="NGOPI BARENG TEMAN" delay={46} color={GOLD} />
            <Chip text="DILAPIS OUTER? RAPI" delay={58} />
          </div>
        </SceneWrap>
      );
    case 7: {
      const buyers = Math.round(
        interpolate(frame, [26, 78], [0, 23], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      );
      return (
        <SceneWrap>
          <BigLine text="DENGAR BAIK-BAIK…" size={84} />
          <Price size={190} delay={4} />
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 150,
              color: WHITE,
              lineHeight: 1,
              textShadow: "0 8px 36px rgba(0,0,0,0.5)",
            }}
          >
            {buyers}
          </div>
          <BigLine text="PEMBELI SUDAH CHECKOUT" size={62} delay={14} />
          <Chip text="JANGAN CUMA JADI PENONTON!" delay={52} color={GOLD} size={42} />
        </SceneWrap>
      );
    }
    case 8: {
      const bounce = Math.abs(Math.sin(frame / 10)) * 34;
      return (
        <SceneWrap>
          <BigLine text="LINK DI" size={120} />
          <BigLine text="DESKRIPSI!" size={120} color={PINK} delay={5} />
          <svg
            width="150"
            height="150"
            viewBox="0 0 100 100"
            style={{ transform: `translateY(${bounce}px)` }}
          >
            <polyline
              points="15,30 50,68 85,30"
              fill="none"
              stroke={GOLD}
              strokeWidth="13"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points="15,55 50,93 85,55"
              fill="none"
              stroke={GOLD}
              strokeWidth="13"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.55}
            />
          </svg>
          <div style={{ display: "flex", gap: 22 }}>
            <Chip text="KLIK" delay={22} />
            <Chip text="PILIH" delay={34} color={MINT} />
            <Chip text="CHECKOUT" delay={46} color={GOLD} />
          </div>
        </SceneWrap>
      );
    }
    default:
      return (
        <SceneWrap>
          <BigLine text="ADEM • STRETCHY" size={88} />
          <BigLine text="V-NECK MANIS" size={88} color={PINK} delay={5} />
          <Price size={170} delay={10} />
          <div
            style={{
              background: "rgba(0,0,0,0.45)",
              border: `3px solid ${GOLD}`,
              borderRadius: 26,
              padding: "26px 40px",
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 56,
              color: WHITE,
              textAlign: "center",
            }}
          >
            s.shopee.co.id/8VAviAH0fz
          </div>
          <BigLine text="SAMPAI JUMPA DI RACUN FASHION BERIKUTNYA!" size={52} delay={20} weight={700} />
        </SceneWrap>
      );
  }
};

// ---------- Photo insert: 2.4s only (2% of 120s), upper zone, never near subtitles ----------
const PhotoCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inS = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  const out = interpolate(frame, [62, 72], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = Math.max(0, inS) * out;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 250,
          transform: `scale(${scale})`,
          opacity: out,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div
          style={{
            background: GOLD,
            color: "#22101c",
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 36,
            padding: "10px 28px",
            borderRadius: 999,
          }}
        >
          FOTO PRODUK ASLINYA
        </div>
        <Img
          src={staticFile("product.jpg")}
          style={{
            width: 760,
            height: 760,
            objectFit: "cover",
            borderRadius: 38,
            border: "7px solid rgba(255,255,255,0.92)",
            boxShadow: "0 30px 90px rgba(0,0,0,0.55), 0 0 70px rgba(255,92,138,0.5)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// ---------- Subtitles (Montserrat Bold, ~82% height zone) ----------
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / data.fps;
  let active: { text: string } | null = null;
  for (const s of data.segments) {
    for (const c of s.cues) {
      if (t >= c.start && t < c.start + c.dur + 0.05) active = c;
    }
  }
  if (!active) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 2030,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        padding: "0 110px",
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 47,
          color: WHITE,
          textAlign: "center",
          lineHeight: 1.28,
          textShadow:
            "2px 0 0 #000, -2px 0 0 #000, 0 2px 0 #000, 0 -2px 0 #000, 2px 2px 0 #000, -2px -2px 0 #000, 0 6px 18px rgba(0,0,0,0.6)",
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

// ---------- Main ----------
export const ShortVideo: React.FC = () => {
  return (
    <AbsoluteFill>
      <Background />
      {data.segments.map((s) => (
        <Sequence key={s.id} from={segStart(s)} durationInFrames={segDur(s) + 9}>
          <Scene id={s.id} />
        </Sequence>
      ))}
      <Sequence from={990} durationInFrames={72}>
        <PhotoCard />
      </Sequence>
      <Subtitles />
      <div
        style={{
          position: "absolute",
          top: 42,
          right: 46,
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 30,
          color: WHITE,
          opacity: 0.55,
          textShadow: "0 2px 10px rgba(0,0,0,0.6)",
        }}
      >
        Gaya Wanita Hari Ini
      </div>
      {data.segments.map((s) => (
        <Sequence key={`a-${s.id}`} from={segStart(s)} durationInFrames={segDur(s)}>
          <Audio src={staticFile(s.audio)} />
        </Sequence>
      ))}
      <Loop durationInFrames={360} times={10}>
        <Audio src={staticFile("backsound.mp3")} volume={0.1} />
      </Loop>
    </AbsoluteFill>
  );
};
