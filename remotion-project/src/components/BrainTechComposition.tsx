import React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Video,
  staticFile,
} from "remotion";
import { Lottie } from "@remotion/lottie";
import geometricData from "../assets/lottie/geometric.json";
import radarData from "../assets/lottie/radar.json";
import dodecahedronData from "../assets/lottie/dodecahedron.json";
import starburstData from "../assets/lottie/starburst.json";
import loadingData from "../assets/lottie/bar_loading.json";
import particleData from "../assets/lottie/particle.json";

const THEME = {
  primary: "#00F5FF",
  secondary: "#BD00FF",
  accent: "#00FF88",
  warning: "#FFB800",
  pink: "#FF6B9D",
  dark: "#0a0a0f",
  card: "#111118",
  border: "#1a1a2e",
  text: "#FFFFFF",
  textSecondary: "rgba(255,255,255,0.7)",
  textMuted: "rgba(255,255,255,0.5)",
};

const FPS = 30;
const TOTAL_FRAMES = FPS * 30;

const SCRIPT_SEGMENTS = [
  { start: 0, end: 10, text: "我们头顶这个重约1.4公斤", highlight: "1.4公斤" },
  { start: 10, end: 19, text: "宇宙最复杂的结构", highlight: "最复杂" },
  { start: 19, end: 27, text: "860亿个神经元", highlight: "860亿" },
  { start: 27, end: 37, text: "需要数2700多年", highlight: "2700年" },
  { start: 37, end: 47, text: "只够点亮20瓦灯泡", highlight: "20瓦" },
  { start: 47, end: 56, text: "支撑思考、记忆、情绪", highlight: "思考记忆" },
  { start: 56, end: 66, text: "大脑特别会偷懒", highlight: "偷懒" },
  { start: 66, end: 77, text: "随身携带的宇宙", highlight: "宇宙" },
];

const SCENES = [
  { id: 1, from: 0, duration: 4, type: "intro" },
  { id: 2, from: 4, duration: 6, type: "neuron" },
  { id: 3, from: 10, duration: 6, type: "energy" },
  { id: 4, from: 16, duration: 6, type: "function" },
  { id: 5, from: 22, duration: 5, type: "lazy" },
  { id: 6, from: 27, duration: 3, type: "outro" },
];

export const BrainTechComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.dark }}>
      <BackgroundLayer frame={frame} width={width} height={height} />
      <BrainVisualization frame={frame} />
      <MainVideo />
      <MainContent />
      <TechHUD frame={frame} />
      <SubtitleBar frame={frame} />
      <ProgressBar frame={frame} />
    </AbsoluteFill>
  );
};

const useFadeIn = (startFrame: number, duration: number) => {
  const frame = useCurrentFrame();
  return interpolate(
    frame,
    [startFrame, startFrame + duration],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
};

const BackgroundLayer: React.FC<{ frame: number; width: number; height: number }> = ({
  frame,
  width,
  height,
}) => {
  const gradientShift = interpolate(frame, [0, TOTAL_FRAMES], [0, 360]);
  const pulse = spring({ frame, fps: FPS, config: { damping: 200 } });

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at ${50 + pulse * 10}% ${30 + pulse * 8}%, #0d0d1a 0%, #0a0a0f 50%, #050508 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `conic-gradient(from ${gradientShift}deg at 50% 40%, transparent 0%, ${THEME.primary}20 8%, transparent 15%, ${THEME.secondary}15 25%, transparent 35%, ${THEME.accent}10 45%, transparent 55%)`,
          opacity: 0.35,
        }}
      />
      <GridBackground width={width} height={height} />
      <NeuronParticles frame={frame} width={width} height={height} />
    </AbsoluteFill>
  );
};

const GridBackground: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity: 0.06 }}>
      <defs>
        <pattern id="brainGrid" width="80" height="80" patternUnits="userSpaceOnUse">
          <path d="M 80 0 L 0 0 0 80" fill="none" stroke={THEME.primary} strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#brainGrid)" />
    </svg>
  );
};

const NeuronParticles: React.FC<{ frame: number; width: number; height: number }> = ({
  frame,
  width,
  height,
}) => {
  const nodes = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: 10 + (i * 31) % 80 + Math.sin(frame * 0.02 + i) * 5,
    y: 20 + (i * 47) % 60 + Math.cos(frame * 0.02 + i) * 3,
    size: 2 + (i % 4),
    phase: i,
  }));

  const connections: { x1: number; y1: number; x2: number; y2: number; opacity: number }[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < Math.min(i + 3, nodes.length); j++) {
      const dist = Math.abs(nodes[i].x - nodes[j].x) + Math.abs(nodes[i].y - nodes[j].y);
      if (dist < 20) {
        const opacity = 0.15 + 0.1 * Math.sin(frame * 0.05 + i + j);
        connections.push({
          x1: nodes[i].x,
          y1: nodes[i].y,
          x2: nodes[j].x,
          y2: nodes[j].y,
          opacity,
        });
      }
    }
  }

  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      {connections.map((c, i) => (
        <line
          key={`line-${i}`}
          x1={`${c.x1}%`}
          y1={`${c.y1}%`}
          x2={`${c.x2}%`}
          y2={`${c.y2}%`}
          stroke={THEME.primary}
          strokeWidth="0.5"
          opacity={c.opacity}
        />
      ))}
      {nodes.map((n) => (
        <circle
          key={`node-${n.id}`}
          cx={`${n.x}%`}
          cy={`${n.y}%`}
          r={n.size}
          fill={THEME.primary}
          opacity={0.4 + 0.2 * Math.sin(frame * 0.03 + n.phase)}
          style={{ filter: `drop-shadow(0 0 ${n.size * 2}px ${THEME.primary})` }}
        />
      ))}
    </svg>
  );
};

const BrainVisualization: React.FC<{ frame: number }> = ({ frame }) => {
  const brainPulse = spring({ frame, fps: FPS, config: { damping: 150 } });
  const brainScale = 0.8 + brainPulse * 0.2;
  const rotateFrame = interpolate(frame, [0, TOTAL_FRAMES], [0, 360], {
    extrapolateRight: "clamp",
  });

  return (
    <Sequence from={0} durationInFrames={TOTAL_FRAMES}>
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: `translate(-50%, -50%) scale(${brainScale})`,
          width: 700,
          height: 700,
          opacity: 0.5,
          zIndex: 2,
        }}
      >
        <Lottie
          animationData={dodecahedronData}
          loop
          style={{ width: "100%", height: "100%", transform: `rotate(${rotateFrame * 0.2}deg)` }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 500,
          height: 500,
          opacity: 0.3,
          zIndex: 3,
        }}
      >
        <Lottie
          animationData={radarData}
          loop
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </Sequence>
  );
};

const MainVideo: React.FC = () => {
  return (
    <Sequence from={0} durationInFrames={TOTAL_FRAMES}>
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 640,
          height: 360,
          borderRadius: 16,
          overflow: "hidden",
          border: `2px solid ${THEME.primary}30`,
          boxShadow: `0 0 40px ${THEME.primary}20, 0 0 80px ${THEME.secondary}10`,
          zIndex: 5,
        }}
      >
        <Video
          src={staticFile("baby_video_fixed.mp4")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          playbackRate={1}
        />
      </div>
    </Sequence>
  );
};

const MainContent: React.FC = () => {
  return (
    <AbsoluteFill>
      {SCENES.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.from * FPS}
          durationInFrames={scene.duration * FPS}
        >
          <SceneContent scene={scene} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const SceneContent: React.FC<{ scene: typeof SCENES[0] }> = ({ scene }) => {
  switch (scene.type) {
    case "intro":
      return <IntroScene />;
    case "neuron":
      return <NeuronScene />;
    case "energy":
      return <EnergyScene />;
    case "function":
      return <FunctionScene />;
    case "lazy":
      return <LazyScene />;
    case "outro":
      return <OutroScene />;
    default:
      return null;
  }
};

const IntroScene: React.FC = () => {
  const opacity = useFadeIn(0, 30);
  const subOpacity = useFadeIn(30, 45);

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={FPS * 4}>
        <div
          style={{
            position: "absolute",
            top: "12%",
            left: "50%",
            transform: "translateX(-50%)",
            textAlign: "center",
            opacity: opacity,
          }}
        >
          <div
            style={{
              fontSize: 20,
              color: THEME.primary,
              fontFamily: "monospace",
              letterSpacing: "0.3em",
              marginBottom: 12,
            }}
          >
            BRAIN FACTS
          </div>
          <div
            style={{
              fontSize: 56,
              color: THEME.text,
              fontWeight: 700,
              textShadow: `0 0 40px ${THEME.primary}60`,
            }}
          >
            宇宙最复杂的结构
          </div>
        </div>
      </Sequence>
      <Sequence from={30} durationInFrames={FPS * 3}>
        <div
          style={{
            position: "absolute",
            top: "25%",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: 22,
            color: THEME.textSecondary,
            textAlign: "center",
            opacity: subOpacity,
          }}
        >
          1.4 公斤 · 860 亿神经元 · 仅 20 瓦能耗
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};

const NeuronScene: React.FC = () => {
  const frame = useCurrentFrame();
  const countAnimation = interpolate(frame, [0, FPS * 3], [0, 86], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={FPS * 6}>
        <div
          style={{
            position: "absolute",
            top: "20%",
            left: "15%",
            padding: "24px 32px",
            background: `${THEME.card}90`,
            border: `1px solid ${THEME.primary}40`,
            borderRadius: 16,
            backdropFilter: "blur(10px)",
            zIndex: 20,
          }}
        >
          <div
            style={{
              fontSize: 14,
              color: THEME.primary,
              fontFamily: "monospace",
              letterSpacing: "0.15em",
              marginBottom: 12,
            }}
          >
            NEURON COUNT
          </div>
          <div
            style={{
              fontSize: 72,
              color: THEME.text,
              fontWeight: 800,
              textShadow: `0 0 30px ${THEME.primary}60`,
            }}
          >
            {Math.round(countAnimation)}
            <span style={{ fontSize: 36, color: THEME.primary }}> 亿</span>
          </div>
          <div style={{ fontSize: 16, color: THEME.textSecondary }}>个神经元组成</div>
          <div
            style={{
              marginTop: 16,
              fontSize: 13,
              color: THEME.textMuted,
              fontFamily: "monospace",
            }}
          >
            每秒数1个需2700年
          </div>
        </div>
      </Sequence>
      <Sequence from={FPS * 2} durationInFrames={FPS * 4}>
        <NeuronAnimation />
      </Sequence>
    </AbsoluteFill>
  );
};

const NeuronAnimation: React.FC = () => {
  const frame = useCurrentFrame();
  const neurons = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    x: 60 + (i * 17) % 30 + Math.sin(frame * 0.03 + i) * 8,
    y: 40 + (i * 23) % 40 + Math.cos(frame * 0.03 + i) * 6,
    size: 6 + (i % 4) * 3,
  }));

  return (
    <svg
      width="500"
      height="400"
      style={{ position: "absolute", top: "35%", right: "10%", zIndex: 10 }}
    >
      {neurons.map((n) => (
        <g key={n.id}>
          <circle
            cx={`${n.x}%`}
            cy={`${n.y}%`}
            r={n.size + 4}
            fill="none"
            stroke={THEME.primary}
            strokeWidth="1"
            opacity={0.3 + 0.2 * Math.sin(frame * 0.05 + n.id)}
          />
          <circle
            cx={`${n.x}%`}
            cy={`${n.y}%`}
            r={n.size}
            fill={THEME.primary}
            opacity={0.6 + 0.3 * Math.sin(frame * 0.05 + n.id)}
            style={{ filter: `drop-shadow(0 0 ${n.size * 2}px ${THEME.primary})` }}
          />
        </g>
      ))}
      {neurons.map((n, i) => {
        if (i < neurons.length - 1) {
          const next = neurons[i + 1];
          return (
            <line
              key={`line-${i}`}
              x1={`${n.x}%`}
              y1={`${n.y}%`}
              x2={`${next.x}%`}
              y2={`${next.y}%`}
              stroke={THEME.secondary}
              strokeWidth="1"
              opacity={0.2 + 0.15 * Math.sin(frame * 0.04 + i)}
              strokeDasharray="4 4"
            />
          );
        }
        return null;
      })}
    </svg>
  );
};

const EnergyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const glowIntensity = 0.5 + 0.5 * Math.sin(frame * 0.08);

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={FPS * 6}>
        <div
          style={{
            position: "absolute",
            top: "18%",
            left: "50%",
            transform: "translateX(-50%)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 18,
              color: THEME.primary,
              fontFamily: "monospace",
              letterSpacing: "0.2em",
              marginBottom: 16,
            }}
          >
            ENERGY CONSUMPTION
          </div>
          <div
            style={{
              fontSize: 96,
              color: THEME.accent,
              fontWeight: 800,
              textShadow: `0 0 ${40 + glowIntensity * 40}px ${THEME.accent}`,
            }}
          >
            20<span style={{ fontSize: 48 }}>W</span>
          </div>
          <div style={{ fontSize: 20, color: THEME.textSecondary, marginTop: 8 }}>
            只够点亮一盏灯泡
          </div>
        </div>
      </Sequence>
      <Sequence from={FPS} durationInFrames={FPS * 5}>
        <LightBulbAnimation frame={frame} />
      </Sequence>
    </AbsoluteFill>
  );
};

const LightBulbAnimation: React.FC<{ frame: number }> = ({ frame }) => {
  const glow = 0.3 + 0.3 * Math.sin(frame * 0.1);

  return (
    <svg
      width="200"
      height="260"
      style={{ position: "absolute", bottom: "25%", right: "20%", zIndex: 15 }}
    >
      <defs>
        <radialGradient id="bulbGlow" cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor={THEME.accent} stopOpacity={0.8 + glow} />
          <stop offset="50%" stopColor={THEME.warning} stopOpacity={0.4} />
          <stop offset="100%" stopColor={THEME.dark} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx="100" cy="80" r="80" fill="url(#bulbGlow)" />
      <ellipse cx="100" cy="85" rx="35" ry="45" fill="none" stroke={THEME.accent} strokeWidth="2" opacity="0.8" />
      <rect x="88" y="130" width="24" height="12" rx="2" fill={THEME.primary} opacity="0.6" />
      <rect x="85" y="142" width="30" height="6" rx="1" fill={THEME.primary} opacity="0.5" />
      <line x1="95" y1="160" x2="95" y2="180" stroke={THEME.border} strokeWidth="2" />
      <line x1="105" y1="160" x2="105" y2="180" stroke={THEME.border} strokeWidth="2" />
    </svg>
  );
};

const FunctionScene: React.FC = () => {
  const frame = useCurrentFrame();

  const functions = [
    { name: "思考", icon: "🧠", color: THEME.primary },
    { name: "记忆", icon: "💾", color: THEME.secondary },
    { name: "情绪", icon: "💭", color: THEME.pink },
    { name: "感知", icon: "👁", color: THEME.accent },
  ];

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={FPS * 6}>
        <div
          style={{
            position: "absolute",
            top: "18%",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: 36,
            color: THEME.text,
            fontWeight: 700,
            textShadow: `0 0 30px ${THEME.primary}40`,
          }}
        >
          这点能量支撑起一切
        </div>
      </Sequence>
      <Sequence from={FPS} durationInFrames={FPS * 5}>
        <div
          style={{
            position: "absolute",
            top: "40%",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: 24,
          }}
        >
          {functions.map((fn, i) => {
            const opacity = interpolate(frame, [i * 8, i * 8 + 30], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const scale = interpolate(frame, [i * 8, i * 8 + 20], [0.8, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={i}
                style={{
                  width: 120,
                  padding: "24px 16px",
                  background: `${THEME.card}80`,
                  border: `1px solid ${fn.color}40`,
                  borderRadius: 14,
                  textAlign: "center",
                  opacity,
                  transform: `scale(${scale})`,
                }}
              >
                <div style={{ fontSize: 36, marginBottom: 8 }}>{fn.icon}</div>
                <div style={{ fontSize: 18, color: fn.color, fontWeight: 600 }}>
                  {fn.name}
                </div>
              </div>
            );
          })}
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};

const LazyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const shake = Math.sin(frame * 0.2) * 3;

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={FPS * 5}>
        <div
          style={{
            position: "absolute",
            top: "20%",
            left: "50%",
            transform: `translateX(-50%) translateX(${shake}px)`,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 28,
              color: THEME.warning,
              fontFamily: "monospace",
              letterSpacing: "0.15em",
              marginBottom: 12,
            }}
          >
            BRAIN HACK
          </div>
          <div
            style={{
              fontSize: 52,
              color: THEME.text,
              fontWeight: 700,
              textShadow: `0 0 40px ${THEME.warning}60`,
            }}
          >
            大脑特别会偷懒
          </div>
          <div style={{ fontSize: 18, color: THEME.textSecondary, marginTop: 16 }}>
            90% 的决定靠直觉和习惯
          </div>
        </div>
      </Sequence>
      <Sequence from={FPS * 2} durationInFrames={FPS * 3}>
        <div
          style={{
            position: "absolute",
            bottom: "20%",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: 16,
          }}
        >
          <SystemLabel name="系统1 (直觉)" percentage={90} color={THEME.warning} />
          <SystemLabel name="系统2 (理性)" percentage={10} color={THEME.primary} />
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};

const SystemLabel: React.FC<{ name: string; percentage: number; color: string }> = ({
  name,
  percentage,
  color,
}) => {
  return (
    <div style={{ textAlign: "center", minWidth: 140 }}>
      <div style={{ fontSize: 14, color: THEME.textSecondary, marginBottom: 8 }}>{name}</div>
      <div
        style={{
          height: 60,
          width: `${percentage}%`,
          minWidth: 60,
          background: `linear-gradient(180deg, ${color}, ${color}40)`,
          borderRadius: 8,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          paddingBottom: 8,
          boxShadow: `0 0 20px ${color}40`,
        }}
      >
        <span style={{ fontSize: 18, color: THEME.text, fontWeight: 700 }}>{percentage}%</span>
      </div>
    </div>
  );
};

const OutroScene: React.FC = () => {
  const opacity = useFadeIn(0, 40);

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={FPS * 3}>
        <div
          style={{
            position: "absolute",
            top: "30%",
            left: "50%",
            transform: "translateX(-50%)",
            textAlign: "center",
            opacity,
          }}
        >
          <div
            style={{
              fontSize: 48,
              color: THEME.text,
              fontWeight: 700,
              textShadow: `0 0 50px ${THEME.primary}80`,
              marginBottom: 16,
            }}
          >
            随身携带的宇宙
          </div>
          <div style={{ fontSize: 20, color: THEME.primary, letterSpacing: "0.2em" }}>
            YOU ARE THE MASTER
          </div>
        </div>
      </Sequence>
      <Sequence from={0} durationInFrames={FPS * 3}>
        <Lottie
          animationData={starburstData}
          loop
          style={{
            position: "absolute",
            top: "20%",
            left: "50%",
            transform: "translateX(-50%)",
            width: 200,
            height: 200,
            opacity: 0.6,
          }}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

const TechHUD: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const timeSeconds = Math.floor(frame / fps);
  const pulse = spring({ frame, fps: FPS, config: { damping: 100 } });

  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 30,
          left: 30,
          width: 50,
          height: 50,
          borderLeft: `2px solid ${THEME.primary}`,
          borderTop: `2px solid ${THEME.primary}`,
          zIndex: 100,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 30,
          right: 30,
          width: 50,
          height: 50,
          borderRight: `2px solid ${THEME.primary}`,
          borderTop: `2px solid ${THEME.primary}`,
          zIndex: 100,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 40,
          left: 90,
          color: THEME.primary,
          fontSize: 12,
          fontFamily: "monospace",
          letterSpacing: "0.15em",
          zIndex: 100,
        }}
      >
        BRAIN RESEARCH v2.0
      </div>
      <div
        style={{
          position: "absolute",
          top: 40,
          right: 90,
          display: "flex",
          alignItems: "center",
          gap: 10,
          zIndex: 100,
        }}
      >
        <div
          style={{
            width: 6 + pulse * 3,
            height: 6 + pulse * 3,
            borderRadius: "50%",
            backgroundColor: THEME.accent,
            boxShadow: `0 0 8px ${THEME.accent}`,
          }}
        />
        <span style={{ color: THEME.primary, fontSize: 12, fontFamily: "monospace" }}>
          {String(Math.floor(timeSeconds / 60)).padStart(2, "0")}:
          {String(timeSeconds % 60).padStart(2, "0")}
        </span>
      </div>
    </>
  );
};

const SubtitleBar: React.FC<{ frame: number }> = ({ frame }) => {
  const subtitles = [
    { start: 0, end: 120, text: "我们头顶这个重约1.4公斤" },
    { start: 120, end: 240, text: "宇宙中已知最复杂的结构" },
    { start: 240, end: 360, text: "由860亿个神经元组成" },
    { start: 360, end: 450, text: "大脑只消耗20瓦能量" },
    { start: 450, end: 540, text: "支撑思考、记忆、情绪" },
    { start: 540, end: 660, text: "大脑特别会偷懒" },
    { start: 660, end: 900, text: "随身携带的宇宙" },
  ];

  const current = subtitles.find((s) => frame >= s.start && frame < s.end);
  if (!current) return null;

  const opacity = interpolate(
    frame,
    [current.start, current.start + 12],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        bottom: 90,
        left: "50%",
        transform: "translateX(-50%)",
        padding: "10px 28px",
        background: `${THEME.dark}90`,
        border: `1px solid ${THEME.border}`,
        borderRadius: 8,
        backdropFilter: "blur(10px)",
        zIndex: 90,
        opacity,
      }}
    >
      <span
        style={{
          color: THEME.text,
          fontSize: 20,
          letterSpacing: "0.03em",
        }}
      >
        {current.text}
      </span>
    </div>
  );
};

const ProgressBar: React.FC<{ frame: number }> = ({ frame }) => {
  const { durationInFrames } = useVideoConfig();
  const progress = (frame / durationInFrames) * 100;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 40,
        left: 40,
        right: 40,
        height: 2,
        backgroundColor: `${THEME.border}`,
        borderRadius: 1,
        zIndex: 90,
      }}
    >
      <div
        style={{
          width: `${Math.min(progress, 100)}%`,
          height: "100%",
          background: `linear-gradient(90deg, ${THEME.primary}, ${THEME.secondary}, ${THEME.accent})`,
          borderRadius: 1,
        }}
      />
    </div>
  );
};
