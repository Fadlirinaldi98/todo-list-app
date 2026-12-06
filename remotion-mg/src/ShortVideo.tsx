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
// STYLE: animated satellite MAP (Wawasan Global7 reference, user 2026-12-06):
// the map base never sits still — continuous zoom/pan following the script,
// glowing highlights + label pins, an animated dashed swap route, and
// karaoke word-by-word subtitles (active word in a blue->green gradient box).
// Map imagery: NASA Blue Marble (public domain), NASA ASTER Run Island
// (public domain, colour-graded), Manhattan aerial CC BY-SA 4.0 — CREDITS.md.
// Narration: public/short/seg-01.mp3 (28.81s). Total 865 frames @30fps.
// ---------------------------------------------------------------------------

const TOTAL_FRAMES = 865; // 28.81s * 30fps, rounded up

const SCRIPT =
  "Tahun seribu enam ratus enam puluh tujuh, Belanda menukar Manhattan dengan satu pulau kecil di Maluku bernama Run. Bukan salah dengar. Pulau yang sekarang jadi jantung kota New York, pusat keuangan dunia, pernah dianggap setara dengan pulau mungil penghasil pala di ujung timur Nusantara. Perjanjian Breda mencatatnya hitam di atas putih. Dan itu baru satu dari dua puluh tujuh kisah sejarah Indonesia yang jarang diceritakan di sekolah. Sisanya jauh lebih gila dari yang kamu kira.";

// --- Word timings (karaoke) -------------------------------------------------
// Timing is proportional to cumulative character counts (deterministic
// estimate, same approach as the previous chunk subtitles; no ASR available).
interface Word {
  text: string;
  from: number;
  to: number;
}
const buildWords = (): Word[] => {
  const raw = SCRIPT.split(" ");
  const total = SCRIPT.length;
  let acc = 0;
  return raw.map((w) => {
    const from = Math.floor((acc / total) * TOTAL_FRAMES);
    acc += w.length + 1;
    const to = Math.min(TOTAL_FRAMES, Math.floor((acc / total) * TOTAL_FRAMES));
    return { text: w, from, to };
  });
};
const WORDS = buildWords();
// Short phrase chunks (max 5 words) so each karaoke state fits on ONE line.
const CHUNKS: Word[][] = [];
for (let i = 0; i < WORDS.length; i += 5) {
  CHUNKS.push(WORDS.slice(i, i + 5));
}

// --- Map geometry -------------------------------------------------------------
// Fractions on the equirectangular Blue Marble (3840x1920, 2:1).
export const RUN = { fx: 0.86022, fy: 0.52528 }; // Pulau Run: 129.68E, 4.55S
export const MAN = { fx: 0.29447, fy: 0.27383 }; // Manhattan: 73.99W, 40.71N
const MAN_E = { fx: MAN.fx + 1, fy: MAN.fy }; // same point, eastward copy
export const INDO = { fx: 0.82778, fy: 0.51111 }; // Indonesia centre
const ROUTE_CTRL = { fx: 1.0774, fy: 0.2 }; // Pacific arc control point

export interface Cam {
  cx: number;
  cy: number;
  dispW: number;
}
export const project = (fx: number, fy: number, cam: Cam) => ({
  x: (fx - cam.cx) * cam.dispW + 540,
  y: (fy - cam.cy) * (cam.dispW / 2) + 960,
});
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeIO = {
  easing: Easing.inOut(Easing.cubic),
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const easeO = {
  easing: Easing.out(Easing.cubic),
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// World map strip: two copies side by side so the camera can pan eastward
// past the antimeridian (Run -> Pacific -> Manhattan) without running off
// the edge of the image. Children render INSIDE the strip (move with map).
export const WorldMap: React.FC<{
  cam: Cam;
  opacity?: number;
  children?: React.ReactNode;
}> = ({ cam, opacity = 1, children }) => {
  const dispH = cam.dispW / 2;
  const left = 540 - cam.cx * cam.dispW;
  const top = 960 - cam.cy * dispH;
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
        }}
      >
        <Img
          src={staticFile("short/map-world.jpg")}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: cam.dispW,
            height: dispH,
          }}
        />
        <Img
          src={staticFile("short/map-world.jpg")}
          style={{
            position: "absolute",
            left: cam.dispW,
            top: 0,
            width: cam.dispW,
            height: dispH,
          }}
        />
        {children}
      </div>
    </AbsoluteFill>
  );
};

// --- Highlight ellipse + label pin -------------------------------------------
export const GlowEllipse: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number;
}> = ({ x, y, w, h, opacity }) => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.045 * Math.sin(frame / 5);
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: "50%",
        border: "5px solid rgba(255,212,0,0.95)",
        boxShadow:
          "0 0 44px rgba(255,212,0,0.55), inset 0 0 44px rgba(255,212,0,0.28)",
        background:
          "radial-gradient(ellipse, rgba(255,212,0,0.16) 0%, rgba(255,212,0,0) 70%)",
        opacity,
        transform: `scale(${pulse})`,
      }}
    />
  );
};

export const Pin: React.FC<{
  x: number;
  y: number;
  label: string;
  sub?: string;
  pop: number;
  color?: string;
}> = ({ x, y, label, sub, pop, color = "#FFD400" }) => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.18 * Math.sin(frame / 4.5);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      <div
        style={{
          position: "absolute",
          left: -26,
          top: -26,
          width: 52,
          height: 52,
          borderRadius: "50%",
          border: `4px solid ${color}`,
          opacity: 0.55,
          transform: `scale(${pulse})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -10,
          top: -10,
          width: 20,
          height: 20,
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
          bottom: 34,
          transform: `translateX(-50%) scale(${pop})`,
          transformOrigin: "bottom center",
          backgroundColor: "rgba(6,10,16,0.88)",
          borderLeft: `7px solid ${color}`,
          borderRadius: 10,
          padding: "10px 20px 12px 16px",
          whiteSpace: "nowrap",
          boxShadow: "0 8px 26px rgba(0,0,0,0.5)",
          opacity: pop,
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 37,
            lineHeight: 1.1,
            color: "#FFFFFF",
          }}
        >
          {label}
        </div>
        {sub ? (
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: 25,
              color,
              marginTop: 2,
            }}
          >
            {sub}
          </div>
        ) : null}
      </div>
    </div>
  );
};

// --- Shot A (0-175): Indonesia wide -> zoom to Banda on the world map --------
export const ShotA: React.FC = () => {
  const frame = useCurrentFrame();
  const cam: Cam = {
    dispW: interpolate(frame, [0, 175], [8200, 14800], easeIO),
    cx: interpolate(frame, [0, 175], [INDO.fx, 0.857], easeIO),
    cy: interpolate(frame, [0, 175], [INDO.fy, 0.5235], easeIO),
  };
  const ringPos = project(RUN.fx, RUN.fy, cam);
  const ringOpacity = interpolate(frame, [100, 122], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      <WorldMap cam={cam} />
      {ringOpacity > 0 ? (
        <GlowEllipse
          x={ringPos.x}
          y={ringPos.y}
          w={300}
          h={175}
          opacity={ringOpacity}
        />
      ) : null}
    </AbsoluteFill>
  );
};

// --- Shot A2 (160-248): NASA ASTER satellite close-up of Run ------------------
// Run Island is the left-most island in the ASTER image, centre ~(0.115, 0.75).
const AsterView: React.FC<{
  scaleFrom: number;
  scaleTo: number;
  dur: number;
  yFrom: number;
  yTo: number;
  fadeIn: number;
  fadeOutAt: number;
  ring: boolean;
  children?: React.ReactNode;
}> = ({ scaleFrom, scaleTo, dur, yFrom, yTo, fadeIn, fadeOutAt, ring, children }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, dur], [scaleFrom, scaleTo], easeO);
  const targetY = interpolate(frame, [0, dur], [yFrom, yTo], easeO);
  const dispW = 2318 * scale;
  const dispH = 1015 * scale;
  const left = 520 - 0.115 * dispW;
  const top = targetY - 0.75 * dispH;
  const opacity = Math.min(
    interpolate(frame, [0, fadeIn], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    fadeOutAt > 0
      ? interpolate(frame, [fadeOutAt, dur], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1
  );
  return (
    <AbsoluteFill
      style={{ overflow: "hidden", backgroundColor: "#06283d", opacity }}
    >
      <Img
        src={staticFile("short/map-run.jpg")}
        style={{
          position: "absolute",
          left,
          top,
          width: dispW,
          height: dispH,
        }}
      />
      {ring ? (
        <GlowEllipse x={520} y={targetY} w={610} h={355} opacity={0.95} />
      ) : null}
      {children}
    </AbsoluteFill>
  );
};

export const ShotRun: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    fps,
    frame: frame - 16,
    config: { damping: 130, stiffness: 160 },
    durationInFrames: 20,
  });
  return (
    <AsterView
      scaleFrom={2.92}
      scaleTo={3.22}
      dur={88}
      yFrom={1180}
      yTo={1120}
      fadeIn={15}
      fadeOutAt={78}
      ring
    >
      {frame > 14 ? (
        <Pin
          x={520}
          y={1120}
          label="Pulau Run"
          sub="Kepulauan Banda, Maluku"
          pop={Math.max(0, pop)}
        />
      ) : null}
    </AsterView>
  );
};

// --- Shot B (240-515): the swap — dashed route across the Pacific ------------
const bezier = (t: number) => {
  const u = 1 - t;
  return {
    fx: u * u * RUN.fx + 2 * u * t * ROUTE_CTRL.fx + t * t * MAN_E.fx,
    fy: u * u * RUN.fy + 2 * u * t * ROUTE_CTRL.fy + t * t * MAN_E.fy,
  };
};

const SwapArrows: React.FC = () => (
  <svg width="60" height="32" viewBox="0 0 60 32">
    <path
      d="M7 10 H47 M47 10 l-10 -6.5 M47 10 l-10 6.5"
      stroke="#FFD400"
      strokeWidth="4.5"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M53 22 H13 M13 22 l10 -6.5 M13 22 l10 6.5"
      stroke="#4FC3F7"
      strokeWidth="4.5"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ShotPan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [12, 232], [0, 1], easeIO);
  const dot = bezier(p);
  const cam: Cam = {
    cx: dot.fx,
    cy: dot.fy,
    dispW: interpolate(frame, [0, 275], [9400, 10300], easeIO),
  };
  const dotStripX = dot.fx * 3840;
  const dotStripY = dot.fy * 1920;
  const runPos = project(RUN.fx, RUN.fy, cam);
  const manPos = project(MAN_E.fx, MAN_E.fy, cam);
  const runLabelOpacity = interpolate(frame, [42, 58], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const manPop = spring({
    fps,
    frame: frame - 200,
    config: { damping: 130, stiffness: 160 },
    durationInFrames: 20,
  });
  const chipPop = spring({
    fps,
    frame: frame - 106,
    config: { damping: 110, stiffness: 170 },
    durationInFrames: 20,
  });
  const chipOpacity = Math.min(
    Math.max(0, chipPop),
    interpolate(frame, [150, 166], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  return (
    <AbsoluteFill>
      <WorldMap cam={cam}>
        <svg
          style={{ position: "absolute", left: 0, top: 0 }}
          width={cam.dispW * 2}
          height={cam.dispW / 2}
          viewBox="0 0 7680 1920"
          preserveAspectRatio="none"
        >
          <defs>
            <clipPath id="route-clip">
              <rect
                x={3280}
                y={0}
                width={Math.max(0, dotStripX - 3280 + 40)}
                height={1920}
              />
            </clipPath>
          </defs>
          <g clipPath="url(#route-clip)">
            <path
              d="M 3304 1009 Q 4137 384 4971 526"
              stroke="rgba(0,0,0,0.45)"
              strokeWidth={12}
              fill="none"
              strokeDasharray="18 13"
              strokeDashoffset={-frame * 1.6}
              strokeLinecap="round"
            />
            <path
              d="M 3304 1009 Q 4137 384 4971 526"
              stroke="#FFD400"
              strokeWidth={6.5}
              fill="none"
              strokeDasharray="18 13"
              strokeDashoffset={-frame * 1.6}
              strokeLinecap="round"
            />
          </g>
          <circle
            cx={dotStripX}
            cy={dotStripY}
            r={32}
            fill="none"
            stroke="rgba(255,212,0,0.45)"
            strokeWidth={4}
          />
          <circle
            cx={dotStripX}
            cy={dotStripY}
            r={16}
            fill="#FFD400"
            stroke="#FFFFFF"
            strokeWidth={5}
          />
        </svg>
      </WorldMap>
      {/* Run label (leaves the frame as the camera flies east) */}
      <div
        style={{
          position: "absolute",
          left: runPos.x,
          top: runPos.y - 150,
          transform: "translateX(-50%)",
          opacity: runLabelOpacity,
          backgroundColor: "rgba(6,10,16,0.88)",
          borderLeft: "7px solid #FFD400",
          borderRadius: 10,
          padding: "10px 20px 12px 16px",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 34,
            color: "#FFFFFF",
          }}
        >
          Pulau Run
        </span>
        <span
          style={{
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 25,
            color: "#FFD400",
          }}
        >
          {"  — penghasil pala terbaik"}
        </span>
      </div>
      {/* Swap chip — anchored above the travelling dot (screen centre) */}
      {chipOpacity > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 768,
            transform: `translateX(-50%) scale(${Math.max(0, chipPop)})`,
            opacity: chipOpacity,
            display: "flex",
            alignItems: "center",
            gap: 16,
            backgroundColor: "rgba(6,10,16,0.9)",
            borderRadius: 999,
            padding: "14px 28px",
            boxShadow: "0 10px 34px rgba(0,0,0,0.55)",
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 31,
              color: "#FFD400",
            }}
          >
            PULAU RUN
          </span>
          <SwapArrows />
          <span
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 31,
              color: "#4FC3F7",
            }}
          >
            MANHATTAN
          </span>
        </div>
      ) : null}
      {/* Manhattan destination pin */}
      {frame > 198 ? (
        <Pin
          x={manPos.x}
          y={manPos.y}
          label="Manhattan"
          sub="New York"
          pop={Math.max(0, manPop)}
          color="#4FC3F7"
        />
      ) : null}
    </AbsoluteFill>
  );
};

// --- Shot C (505-655): zoom to Manhattan, then aerial photo -------------------
export const ShotManhattan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam: Cam = {
    dispW: interpolate(frame, [0, 70], [10300, 15600], easeO),
    cx: interpolate(frame, [0, 70], [MAN_E.fx, MAN_E.fx - 0.003], easeO),
    cy: interpolate(frame, [0, 70], [MAN_E.fy, MAN_E.fy + 0.003], easeO),
  };
  const mapOpacity = interpolate(frame, [45, 70], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Aerial photo layer (starts at local frame 40 = global 545)
  const a = frame - 40;
  const aScale = interpolate(a, [0, 110], [1.02, 1.13], easeO);
  const aDispW = 2560 * aScale;
  const aDispH = 1920 * aScale;
  const ax = interpolate(a, [0, 110], [540, 515], easeO);
  const ay = interpolate(a, [0, 110], [950, 920], easeO);
  const aOpacity =
    a < 0
      ? 0
      : Math.min(
          interpolate(a, [0, 25], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          interpolate(a, [98, 110], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        );
  const pinPop = spring({
    fps,
    frame: frame - 53,
    config: { damping: 130, stiffness: 160 },
    durationInFrames: 20,
  });
  return (
    <AbsoluteFill>
      <WorldMap cam={cam} opacity={mapOpacity} />
      {a >= 0 ? (
        <AbsoluteFill
          style={{ overflow: "hidden", backgroundColor: "#0a1622", opacity: aOpacity }}
        >
          <Img
            src={staticFile("short/map-manhattan.jpg")}
            style={{
              position: "absolute",
              left: ax - 0.5 * aDispW,
              top: ay - 0.5 * aDispH,
              width: aDispW,
              height: aDispH,
            }}
          />
          {frame > 51 ? (
            <Pin
              x={505}
              y={800}
              label="Manhattan"
              sub="New York, Amerika Serikat"
              pop={Math.max(0, pinPop)}
              color="#4FC3F7"
            />
          ) : null}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// --- Shot D (645-865): back to Run for the closing ----------------------------
export const ShotClosing: React.FC = () => {
  const frame = useCurrentFrame();
  const cam: Cam = {
    dispW: interpolate(frame, [0, 80], [15000, 11800], easeIO),
    cx: interpolate(frame, [0, 80], [0.857, RUN.fx], easeIO),
    cy: interpolate(frame, [0, 80], [0.5235, RUN.fy], easeIO),
  };
  const mapOpacity = interpolate(frame, [50, 75], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ringPos = project(RUN.fx, RUN.fy, cam);
  return (
    <AbsoluteFill>
      <WorldMap cam={cam} opacity={mapOpacity} />
      <GlowEllipse x={ringPos.x} y={ringPos.y} w={280} h={165} opacity={0.9 * mapOpacity} />
      <Sequence from={50} durationInFrames={170} layout="none">
        <AsterView
          scaleFrom={3.22}
          scaleTo={2.96}
          dur={170}
          yFrom={1150}
          yTo={1185}
          fadeIn={25}
          fadeOutAt={0}
          ring
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// --- Title pop (kept from the approved previous version) ----------------------
export const TitlePop: React.FC = () => {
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

// --- 1667 count-up badge -------------------------------------------------------
export const YearBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    fps,
    frame,
    config: { damping: 110, stiffness: 180 },
    durationInFrames: 20,
  });
  const count = Math.round(
    interpolate(frame, [10, 54], [0, 1667], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    })
  );
  const opacity = interpolate(frame, [88, 99], [1, 0], {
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
          fontSize: 104,
          lineHeight: 1,
          color: "#FFD400",
          WebkitTextStroke: "3px #000000",
          textShadow: "0 4px 0 rgba(0,0,0,0.9), 0 10px 30px rgba(0,0,0,0.8)",
        }}
      >
        {count}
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
          }}
        >
          MANHATTAN DITUKAR PULAU RUN
        </span>
      </div>
    </div>
  );
};

// --- Nutmeg inset (seasoning, over the pan) ------------------------------------
export const NutmegInset: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    fps,
    frame,
    config: { damping: 120, stiffness: 160 },
    durationInFrames: 20,
  });
  const opacity = Math.min(
    Math.max(0, pop),
    interpolate(frame, [118, 132], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  return (
    <div
      style={{
        position: "absolute",
        right: 44,
        bottom: 350,
        width: 300,
        opacity,
        transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])})`,
        transformOrigin: "bottom right",
      }}
    >
      <div
        style={{
          textAlign: "center",
          marginBottom: 12,
        }}
      >
        <span
          style={{
            backgroundColor: "rgba(6,10,16,0.88)",
            borderRadius: 999,
            padding: "8px 20px 10px",
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 26,
            color: "#FFD400",
            whiteSpace: "nowrap",
          }}
        >
          Penghasil pala terbaik di dunia
        </span>
      </div>
      <Img
        src={staticFile("short/wk_nutmeg.jpg")}
        style={{
          width: 300,
          height: 300,
          objectFit: "cover",
          borderRadius: 22,
          border: "4px solid rgba(255,255,255,0.9)",
          boxShadow: "0 14px 40px rgba(0,0,0,0.55)",
        }}
      />
    </div>
  );
};

// --- Breda pill ------------------------------------------------------------------
export const BredaPill: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    fps,
    frame,
    config: { damping: 120, stiffness: 170 },
    durationInFrames: 20,
  });
  const opacity = Math.min(
    Math.max(0, pop),
    interpolate(frame, [112, 124], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  return (
    <div
      style={{
        position: "absolute",
        top: 150,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity,
        transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])})`,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(8,8,12,0.88)",
          borderBottom: "6px solid #FFD400",
          borderRadius: 12,
          padding: "14px 36px 16px",
          textAlign: "center",
          boxShadow: "0 10px 34px rgba(0,0,0,0.5)",
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 44,
            color: "#FFFFFF",
            whiteSpace: "nowrap",
          }}
        >
          Perjanjian Breda 1667
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 26,
            color: "#FFD400",
            marginTop: 3,
          }}
        >
          tercatat hitam di atas putih
        </div>
      </div>
    </div>
  );
};

// --- "27 kisah" badge --------------------------------------------------------------
export const KisahBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = Math.min(
    interpolate(frame, [0, 12], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    interpolate(frame, [104, 117], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  return (
    <div
      style={{
        position: "absolute",
        // bottom 480 (was 308): the v3 subtitle band occupies top 1500..1648,
        // i.e. bottom 272..420 — bottom 308 made the pill overlap the band.
        bottom: 480,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(6,10,16,0.85)",
          borderRadius: 999,
          padding: "10px 28px 12px",
        }}
      >
        <span
          style={{
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 30,
            color: "#FFFFFF",
          }}
        >
          Baru 1 dari{" "}
        </span>
        <span
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 30,
            color: "#FFD400",
          }}
        >
          27 kisah
        </span>
        <span
          style={{
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 30,
            color: "#FFFFFF",
          }}
        >
          {" "}
          sejarah Indonesia
        </span>
      </div>
    </div>
  );
};

// --- Karaoke subtitles ---------------------------------------------------------------
// Presentation (v3, user feedback 2026-12-06): smaller type, short <=5-word
// chunks (one line per state), and a single tidy band whose centre sits at
// 82% of frame height (top 1500 + height 148 -> centre 1574/1920) — above
// the Shorts bottom UI zone, constant for the whole video (no jumping while
// the opening title elements, which sit higher, are on screen).
const KaraokeSubtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const activeIdx = WORDS.findIndex((w) => frame >= w.from && frame < w.to);
  const idx = activeIdx >= 0 ? activeIdx : WORDS.length - 1;
  const chunkIdx = Math.floor(idx / 5);
  const chunk = CHUNKS[chunkIdx];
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

// --- Scale wrapper: design 1080x1920 -> render 1440x2560 --------------------
export const ScaleV: React.FC<{ children: React.ReactNode }> = ({ children }) => (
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

export const ShortVideo: React.FC = () => {
  return (
    <ScaleV>
      <AbsoluteFill style={{ backgroundColor: "#04182e" }}>
        {/* Animated map base — never sits still */}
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
        <Sequence from={645} durationInFrames={220} layout="none">
          <ShotClosing />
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
        {/* Motion graphics */}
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
        {/* Karaoke subtitles (full duration) */}
        <KaraokeSubtitles />
        {/* Audio: narration + quiet backsound */}
        <Audio src={staticFile("short/seg-01.mp3")} />
        <Audio src={staticFile("short/backsound-short.mp3")} volume={0.1} />
      </AbsoluteFill>
    </ScaleV>
  );
};
