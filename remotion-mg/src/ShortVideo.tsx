import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT } from "./fonts";

// ---------------------------------------------------------------------------
// Vertical Short (design canvas 1080x1920, rendered at 1440x2560 via scale).
// Kisah Sejarah seg-01: "Pulau Run Ditukar Manhattan" — hook story.
// Narration: public/short/seg-01.mp3 (28.81s). Total 865 frames @30fps.
// ---------------------------------------------------------------------------

const TOTAL_FRAMES = 865; // 28.81s * 30fps, rounded up

const SCRIPT =
  "Tahun seribu enam ratus enam puluh tujuh, Belanda menukar Manhattan dengan satu pulau kecil di Maluku bernama Run. Bukan salah dengar. Pulau yang sekarang jadi jantung kota New York, pusat keuangan dunia, pernah dianggap setara dengan pulau mungil penghasil pala di ujung timur Nusantara. Perjanjian Breda mencatatnya hitam di atas putih. Dan itu baru satu dari dua puluh tujuh kisah sejarah Indonesia yang jarang diceritakan di sekolah. Sisanya jauh lebih gila dari yang kamu kira.";

// Split the script into subtitle chunks of <= 6 words; timing is proportional
// to cumulative character counts (deterministic estimate, no ASR available).
interface Chunk {
  text: string;
  from: number;
  to: number;
}
const buildChunks = (): Chunk[] => {
  const words = SCRIPT.split(" ");
  const groups: string[] = [];
  for (let i = 0; i < words.length; i += 6) {
    groups.push(words.slice(i, i + 6).join(" "));
  }
  const totalChars = SCRIPT.length;
  let acc = 0;
  return groups.map((g) => {
    const from = Math.floor((acc / totalChars) * TOTAL_FRAMES);
    acc += g.length + 1;
    const to = Math.min(
      TOTAL_FRAMES,
      Math.floor((acc / totalChars) * TOTAL_FRAMES)
    );
    return { text: g, from, to };
  });
};
const CHUNKS = buildChunks();

// --- Ken Burns photo -------------------------------------------------------
const KenBurns: React.FC<{ src: string; dur: number; flip?: boolean }> = ({
  src,
  dur,
  flip,
}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, dur], [1.14, 1.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const x = interpolate(frame, [0, dur], flip ? [18, -18] : [-18, 18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translate(${x}px, 0px)`,
        }}
      />
    </AbsoluteFill>
  );
};

// --- Vertical lower-third ---------------------------------------------------
const ShortLowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = 105;
  const inSpring = spring({
    fps,
    frame,
    config: { damping: 200, stiffness: 120 },
    durationInFrames: 18,
  });
  const outP = interpolate(frame, [dur - 14, dur - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tx = interpolate(inSpring, [0, 1], [-70, 0]) + outP * -70;
  const opacity = Math.min(inSpring, 1 - outP);
  return (
    <div
      style={{
        position: "absolute",
        left: 54,
        bottom: 430,
        opacity,
        transform: `translateX(${tx}px)`,
        display: "flex",
        alignItems: "stretch",
        maxWidth: 950,
      }}
    >
      <div
        style={{
          width: 13,
          backgroundColor: "#FFD400",
          borderRadius: 4,
          boxShadow: "0 4px 18px rgba(0,0,0,0.45)",
        }}
      />
      <div
        style={{
          backgroundColor: "rgba(8,8,12,0.8)",
          padding: "18px 30px 20px 26px",
          borderRadius: "0 14px 14px 0",
          boxShadow: "0 6px 24px rgba(0,0,0,0.45)",
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 25,
            letterSpacing: 5,
            color: "#FFD400",
            textTransform: "uppercase",
            marginBottom: 5,
          }}
        >
          Kisah Sejarah
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 52,
            lineHeight: 1.12,
            color: "#FFFFFF",
            textShadow: "0 3px 10px rgba(0,0,0,0.85)",
          }}
        >
          Pulau Run Ditukar Manhattan
        </div>
      </div>
    </div>
  );
};

// --- Vertical emphasis ------------------------------------------------------
const ShortEmphasis: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = 120;
  const pop = spring({
    fps,
    frame,
    config: { damping: 95, stiffness: 210, mass: 0.9 },
    durationInFrames: 26,
  });
  const scale = interpolate(pop, [0, 1], [0.55, 1]);
  const fadeIn = interpolate(frame, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [dur - 14, dur - 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(fadeIn, fadeOut);
  const count = Math.round(
    interpolate(frame, [6, 38], [0, 1667], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    })
  );
  return (
    <AbsoluteFill
      style={{ justifyContent: "center", alignItems: "center" }}
    >
      <div
        style={{
          opacity,
          transform: `scale(${scale})`,
          backgroundColor: "rgba(5,5,8,0.55)",
          borderRadius: 22,
          padding: "30px 44px 34px",
          maxWidth: 980,
          boxShadow: "0 10px 34px rgba(0,0,0,0.4)",
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 84,
            lineHeight: 1.14,
            textAlign: "center",
            color: "#FFD400",
            WebkitTextStroke: "3px #000000",
            textShadow:
              "0 4px 0 rgba(0,0,0,0.9), 0 8px 26px rgba(0,0,0,0.85)",
          }}
        >
          {`${count} — MANHATTAN DITUKAR PULAU RUN`}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// --- Vertical diagram show --------------------------------------------------
const ShortDiagram: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = 180;
  const fadeIn = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [dur - 16, dur - 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const zoom = interpolate(frame, [0, dur - 1], [1.0, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
      <AbsoluteFill style={{ backgroundColor: "rgba(7,8,14,0.95)" }} />
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(8,8,12,0.85)",
            borderBottom: "6px solid #FFD400",
            borderRadius: 12,
            padding: "14px 34px 16px",
          }}
        >
          <span
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 42,
              color: "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            Perjanjian Breda 1667
          </span>
        </div>
      </div>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "260px 40px 200px",
        }}
      >
        <Img
          src={staticFile("diagrams/diag_tukar.png")}
          style={{
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: "contain",
            transform: `scale(${zoom})`,
            borderRadius: 12,
            boxShadow: "0 18px 60px rgba(0,0,0,0.65)",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// --- Subtitles ---------------------------------------------------------------
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const chunk = CHUNKS.find((c) => frame >= c.from && frame < c.to);
  if (!chunk) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 130,
        display: "flex",
        justifyContent: "center",
        padding: "0 60px",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(0,0,0,0.5)",
          borderRadius: 14,
          padding: "14px 26px 16px",
          maxWidth: 960,
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 47,
            lineHeight: 1.25,
            textAlign: "center",
            color: "#FFFFFF",
            textShadow: "0 2px 8px rgba(0,0,0,0.9)",
          }}
        >
          {chunk.text}
        </div>
      </div>
    </div>
  );
};

// --- Scale wrapper: design 1080x1920 -> render 1440x2560 --------------------
const ScaleV: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        transform: "scale(1.3333333)",
        transformOrigin: "top left",
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

const PHOTOS: { src: string; from: number; dur: number; flip?: boolean }[] = [
  { src: "short/ai-run-manhattan.webp", from: 0, dur: 150 },
  { src: "short/wk_nutmeg.jpg", from: 150, dur: 150, flip: true },
  { src: "short/ai-ternate.webp", from: 300, dur: 150 },
  { src: "short/ai-pinisi.webp", from: 450, dur: 180, flip: true },
  { src: "short/ai-run-manhattan.webp", from: 630, dur: 235 },
];

export const ShortVideo: React.FC = () => {
  return (
    <ScaleV>
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        {/* Base photos with Ken Burns */}
        {PHOTOS.map((p, i) => (
          <Sequence key={i} from={p.from} durationInFrames={p.dur} layout="none">
            <KenBurns src={p.src} dur={p.dur} flip={p.flip} />
          </Sequence>
        ))}
        {/* Readability gradients */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0.30) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.74) 100%)",
          }}
        />
        {/* Watermark */}
        <div
          style={{
            position: "absolute",
            top: 46,
            right: 50,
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
        {/* Motion graphics */}
        <Sequence from={9} durationInFrames={105} layout="none">
          <ShortLowerThird />
        </Sequence>
        <Sequence from={135} durationInFrames={120} layout="none">
          <ShortEmphasis />
        </Sequence>
        <Sequence from={300} durationInFrames={180} layout="none">
          <ShortDiagram />
        </Sequence>
        {/* Subtitles (full duration) */}
        <Subtitles />
        {/* Audio: narration + quiet backsound */}
        <Audio src={staticFile("short/seg-01.mp3")} />
        <Audio src={staticFile("short/backsound-short.mp3")} volume={0.1} />
      </AbsoluteFill>
    </ScaleV>
  );
};
