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
  Img,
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
const TOTAL_DURATION = 30;
const TOTAL_FRAMES = FPS * TOTAL_DURATION;

const SCENES = [
  { id: 1, from: 0, duration: 5, type: "intro" },
  { id: 2, from: 5, duration: 10, type: "baby_showcase" },
  { id: 3, from: 15, duration: 8, type: "effect_demo" },
  { id: 4, from: 23, duration: 7, type: "outro" },
];

const BABY_DATA = {
  title: "AI 智能婴儿分析系统",
  subtitle: "表情识别 · 状态监控 · 数据可视化",
  metrics: [
    { label: "情绪指数", value: "98%", status: "平稳", color: THEME.accent },
    { label: "状态评估", value: "优", status: "健康", color: THEME.primary },
    { label: "数据采样", value: "30fps", status: "实时", color: THEME.secondary },
  ],
  expressions: [
    { name: "平静", confidence: 95, color: THEME.accent },
    { name: "自信", confidence: 88, color: THEME.primary },
    { name: "好奇", confidence: 72, color: THEME.pink },
  ],
};

export const BabyTechComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.dark }}>
      <BackgroundLayer frame={frame} width={width} height={height} />
      <MainVideo />
      <MainContent />
      <TechHUD frame={frame} />
      <BabyDataPanel frame={frame} />
      <ExpressionMeter frame={frame} />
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
  const floatY = interpolate(frame, [0, TOTAL_FRAMES], [0, 20], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at ${30 + pulse * 20}% ${20 + pulse * 10}%, #0d0d1a 0%, #0a0a0f 60%, #050508 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `conic-gradient(from ${gradientShift}deg at 50% 50%, transparent 0%, ${THEME.primary}15 5%, transparent 10%, ${THEME.secondary}12 20%, transparent 30%, ${THEME.pink}10 40%, transparent 50%)`,
          opacity: 0.3,
        }}
      />
      <GridBackground width={width} height={height} />
      <FloatingParticles frame={frame} width={width} height={height} floatY={floatY} />
      <Lottie
        animationData={geometricData}
        loop
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          opacity: 0.06,
        }}
      />
    </AbsoluteFill>
  );
};

const GridBackground: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  return (
    <svg
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0, opacity: 0.08 }}
    >
      <defs>
        <pattern id="babyGrid" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M 60 0 L 0 0 0 60" fill="none" stroke={THEME.primary} strokeWidth="0.5" />
        </pattern>
        <pattern id="babyGridSmall" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M 12 0 L 0 0 0 12" fill="none" stroke={THEME.primary} strokeWidth="0.3" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#babyGrid)" />
      <rect width="100%" height="100%" fill="url(#babyGridSmall)" />
    </svg>
  );
};

const FloatingParticles: React.FC<{
  frame: number;
  width: number;
  height: number;
  floatY: number;
}> = ({ frame, width, height, floatY }) => {
  const particles = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    x: ((i * 73 + frame * 0.5) % 100),
    y: ((i * 47 + frame * 0.3 + floatY) % 100),
    size: 3 + (i % 4) * 2,
    color: i % 3 === 0 ? THEME.primary : i % 3 === 1 ? THEME.secondary : THEME.pink,
    opacity: 0.3 + (i % 5) * 0.1,
  }));

  return (
    <svg
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0 }}
    >
      {particles.map((p) => (
        <circle
          key={p.id}
          cx={`${p.x}%`}
          cy={`${p.y}%`}
          r={p.size}
          fill={p.color}
          opacity={p.opacity}
          style={{ filter: `blur(${p.size * 0.5}px)` }}
        />
      ))}
    </svg>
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
          width: 900,
          height: 600,
          borderRadius: 24,
          overflow: "hidden",
          border: `2px solid ${THEME.primary}40`,
          boxShadow: `0 0 40px ${THEME.primary}30, 0 0 80px ${THEME.secondary}20`,
          zIndex: 5,
        }}
      >
        <Video
          src={staticFile("baby_video_fixed.mp4")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
          playbackRate={1}
        />
        <VideoOverlay />
      </div>
    </Sequence>
  );
};

const VideoOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const scanY = interpolate(frame, [0, TOTAL_FRAMES], [0, 100], {
    extrapolateRight: "clamp",
  });

  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${THEME.primary}, transparent)`,
          opacity: 0.6,
          transform: `translateY(${scanY}%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, transparent 0%, rgba(10,10,15,0.1) 50%, rgba(10,10,15,0.3) 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 16,
          left: 16,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "6px 12px",
          background: `${THEME.dark}80`,
          border: `1px solid ${THEME.primary}40`,
          borderRadius: 6,
        }}
      >
        <div
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            backgroundColor: THEME.accent,
            boxShadow: `0 0 8px ${THEME.accent}`,
          }}
        />
        <span style={{ fontSize: 12, color: THEME.accent, fontFamily: "monospace" }}>
          MONITORING
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 16,
          left: 16,
          right: 16,
          height: 3,
          backgroundColor: `${THEME.border}80`,
          borderRadius: 2,
        }}
      >
        <div
          style={{
            height: "100%",
            width: "100%",
            background: `linear-gradient(90deg, ${THEME.primary}, ${THEME.secondary}, ${THEME.pink})`,
            borderRadius: 2,
          }}
        />
      </div>
    </>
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
    case "baby_showcase":
      return <BabyShowcaseScene />;
    case "effect_demo":
      return <EffectDemoScene />;
    case "outro":
      return <OutroScene />;
    default:
      return null;
  }
};

const IntroScene: React.FC = () => {
  const titleOpacity = useFadeIn(0, 30);
  const subOpacity = useFadeIn(30, 45);

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={FPS * 5}>
        <div
          style={{
            position: "absolute",
            top: "15%",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: 32,
            color: THEME.primary,
            fontFamily: "monospace",
            letterSpacing: "0.3em",
            textAlign: "center",
            opacity: titleOpacity,
          }}
        >
          NEURAL BABY MONITOR
        </div>
      </Sequence>
      <Sequence from={30} durationInFrames={FPS * 4}>
        <div
          style={{
            position: "absolute",
            top: "22%",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: 20,
            color: THEME.textSecondary,
            textAlign: "center",
            opacity: subOpacity,
          }}
        >
          {BABY_DATA.subtitle}
        </div>
      </Sequence>
      <Sequence from={0} durationInFrames={FPS * 5}>
        <Lottie
          animationData={starburstData}
          loop
          style={{
            position: "absolute",
            top: "28%",
            left: "50%",
            transform: "translateX(-50%)",
            width: 120,
            height: 120,
            opacity: 0.9,
          }}
        />
      </Sequence>
      <Sequence from={60} durationInFrames={FPS * 2}>
        <div
          style={{
            position: "absolute",
            top: "38%",
            left: "50%",
            transform: "translateX(-50%)",
            padding: "8px 20px",
            background: `${THEME.accent}20`,
            border: `1px solid ${THEME.accent}`,
            borderRadius: 6,
            fontSize: 16,
            color: THEME.accent,
            fontFamily: "monospace",
            opacity: subOpacity,
          }}
        >
          INITIALIZING...
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};

const BabyShowcaseScene: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={FPS * 10}>
        <SidePanel frame={frame} />
      </Sequence>
      <Sequence from={0} durationInFrames={FPS * 10}>
        <Lottie
          animationData={radarData}
          loop
          style={{
            position: "absolute",
            top: "30%",
            left: "50%",
            transform: "translateX(-50%)",
            width: 80,
            height: 80,
            opacity: 0.7,
          }}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

const SidePanel: React.FC<{ frame: number }> = ({ frame }) => {
  const panelOpacity = useFadeIn(0, 30);

  return (
    <div
      style={{
        position: "absolute",
        right: 40,
        top: "35%",
        width: 280,
        padding: "20px",
        background: `${THEME.card}90`,
        border: `1px solid ${THEME.border}`,
        borderRadius: 12,
        backdropFilter: "blur(20px)",
        opacity: panelOpacity,
      }}
    >
      <div
        style={{
          fontSize: 14,
          color: THEME.primary,
          fontFamily: "monospace",
          marginBottom: 16,
          letterSpacing: "0.1em",
        }}
      >
        BIO METRICS
      </div>
      {BABY_DATA.metrics.map((metric, i) => (
        <div
          key={i}
          style={{
            marginBottom: i < BABY_DATA.metrics.length - 1 ? 16 : 0,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 6,
            }}
          >
            <span style={{ fontSize: 13, color: THEME.textSecondary }}>
              {metric.label}
            </span>
            <span
              style={{
                fontSize: 16,
                color: metric.color,
                fontWeight: 700,
              }}
            >
              {metric.value}
            </span>
          </div>
          <div
            style={{
              height: 4,
              backgroundColor: `${THEME.border}`,
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${85 + i * 5}%`,
                height: "100%",
                background: `linear-gradient(90deg, ${metric.color}, ${THEME.secondary})`,
                borderRadius: 2,
              }}
            />
          </div>
          <div
            style={{
              fontSize: 11,
              color: THEME.textMuted,
              marginTop: 4,
              fontFamily: "monospace",
            }}
          >
            {metric.status}
          </div>
        </div>
      ))}
    </div>
  );
};

const EffectDemoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const rotateFrame = interpolate(frame, [0, FPS * 8], [0, 360], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={FPS * 8}>
        <div
          style={{
            position: "absolute",
            top: "15%",
            left: "50%",
            transform: `translateX(-50%) rotate(${rotateFrame * 0.3}deg)`,
          }}
        >
          <Lottie
            animationData={dodecahedronData}
            loop
            style={{
              width: 180,
              height: 180,
              opacity: 0.85,
            }}
          />
        </div>
      </Sequence>
      <Sequence from={FPS} durationInFrames={FPS * 7}>
        <DataVisualization frame={frame} />
      </Sequence>
    </AbsoluteFill>
  );
};

const DataVisualization: React.FC<{ frame: number }> = ({ frame }) => {
  const progress = interpolate(frame, [0, FPS * 8], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: "20%",
        left: "50%",
        transform: "translateX(-50%)",
        width: 500,
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontSize: 18,
          color: THEME.primary,
          marginBottom: 12,
          fontFamily: "monospace",
          letterSpacing: "0.15em",
        }}
      >
        ANALYSIS COMPLETE
      </div>
      <div
        style={{
          height: 8,
          backgroundColor: `${THEME.border}`,
          borderRadius: 4,
          overflow: "hidden",
          marginBottom: 16,
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${THEME.primary}, ${THEME.accent}, ${THEME.secondary})`,
            borderRadius: 4,
            boxShadow: `0 0 20px ${THEME.primary}60`,
          }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 20 }}>
        <Lottie
          animationData={loadingData}
          loop
          style={{ width: 120, height: 40, opacity: 0.6 }}
        />
      </div>
    </div>
  );
};

const OutroScene: React.FC = () => {
  const titleOpacity = useFadeIn(0, 45);
  const subOpacity = useFadeIn(3 * FPS, 60);

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={FPS * 7}>
        <div
          style={{
            position: "absolute",
            top: "30%",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: 42,
            color: THEME.text,
            fontWeight: 700,
            textAlign: "center",
            textShadow: `0 0 40px ${THEME.primary}80`,
            opacity: titleOpacity,
          }}
        >
          AI 守护成长
        </div>
      </Sequence>
      <Sequence from={3 * FPS} durationInFrames={FPS * 4}>
        <div
          style={{
            position: "absolute",
            top: "45%",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: 18,
            color: THEME.textSecondary,
            textAlign: "center",
            letterSpacing: "0.1em",
            opacity: subOpacity,
          }}
        >
          Neural Baby Monitor · Tech Style
        </div>
      </Sequence>
      <Sequence from={0} durationInFrames={FPS * 7}>
        <Lottie
          animationData={starburstData}
          loop
          style={{
            position: "absolute",
            top: "15%",
            right: "20%",
            width: 150,
            height: 150,
            opacity: 0.8,
          }}
        />
      </Sequence>
      <Sequence from={2 * FPS} durationInFrames={FPS * 5}>
        <Lottie
          animationData={particleData}
          loop
          style={{
            position: "absolute",
            bottom: "10%",
            left: "15%",
            width: 120,
            height: 120,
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
          width: 60,
          height: 60,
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
          width: 60,
          height: 60,
          borderRight: `2px solid ${THEME.primary}`,
          borderTop: `2px solid ${THEME.primary}`,
          zIndex: 100,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 80,
          left: 30,
          width: 60,
          height: 60,
          borderLeft: `2px solid ${THEME.primary}`,
          borderBottom: `2px solid ${THEME.primary}`,
          zIndex: 100,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 80,
          right: 30,
          width: 60,
          height: 60,
          borderRight: `2px solid ${THEME.primary}`,
          borderBottom: `2px solid ${THEME.primary}`,
          zIndex: 100,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 40,
          right: 100,
          display: "flex",
          alignItems: "center",
          gap: 10,
          zIndex: 100,
        }}
      >
        <div
          style={{
            width: 8 + pulse * 4,
            height: 8 + pulse * 4,
            borderRadius: "50%",
            backgroundColor: THEME.accent,
            boxShadow: `0 0 10px ${THEME.accent}`,
          }}
        />
        <span
          style={{
            color: THEME.primary,
            fontSize: 13,
            fontFamily: "monospace",
          }}
        >
          REC · {String(Math.floor(timeSeconds / 60)).padStart(2, "0")}:
          {String(timeSeconds % 60).padStart(2, "0")}
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 40,
          left: 100,
          color: THEME.primary,
          fontSize: 13,
          fontFamily: "monospace",
          letterSpacing: "0.1em",
          zIndex: 100,
        }}
      >
        AI MONITORING SYSTEM v2.0
      </div>
    </>
  );
};

const BabyDataPanel: React.FC<{ frame: number }> = ({ frame }) => {
  const panelOpacity = useFadeIn(5 * FPS, 30);

  return (
    <Sequence from={5 * FPS} durationInFrames={FPS * 20}>
      <div
        style={{
          position: "absolute",
          left: 40,
          bottom: 120,
          padding: "16px 20px",
          background: `${THEME.card}80`,
          border: `1px solid ${THEME.border}`,
          borderRadius: 10,
          opacity: panelOpacity,
          zIndex: 20,
        }}
      >
        <div
          style={{
            fontSize: 12,
            color: THEME.primary,
            fontFamily: "monospace",
            marginBottom: 10,
          }}
        >
          EXPRESSION ANALYSIS
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {BABY_DATA.expressions.map((expr, i) => (
            <div
              key={i}
              style={{
                textAlign: "center",
                minWidth: 80,
              }}
            >
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: expr.color,
                  textShadow: `0 0 10px ${expr.color}40`,
                }}
              >
                {expr.confidence}%
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: THEME.textSecondary,
                }}
              >
                {expr.name}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Sequence>
  );
};

const ExpressionMeter: React.FC<{ frame: number }> = ({ frame }) => {
  const meterOpacity = useFadeIn(5 * FPS, 30);

  return (
    <Sequence from={5 * FPS} durationInFrames={FPS * 20}>
      <div
        style={{
          position: "absolute",
          left: 40,
          bottom: 60,
          width: 400,
          opacity: meterOpacity,
          zIndex: 20,
        }}
      >
        <div
          style={{
            fontSize: 11,
            color: THEME.textMuted,
            fontFamily: "monospace",
            marginBottom: 6,
          }}
        >
          CONFIDENCE METRIC
        </div>
        <div
          style={{
            height: 6,
            backgroundColor: `${THEME.border}`,
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${90 + frame * 0.01}%`,
              height: "100%",
              background: `linear-gradient(90deg, ${THEME.accent}, ${THEME.primary}, ${THEME.secondary})`,
              borderRadius: 3,
              boxShadow: `0 0 15px ${THEME.primary}60`,
            }}
          />
        </div>
      </div>
    </Sequence>
  );
};

const SubtitleBar: React.FC<{ frame: number }> = ({ frame }) => {
  const subtitles = [
    { start: 0, end: 150, text: "神经网络分析婴儿状态" },
    { start: 150, end: 300, text: "实时表情识别与数据监控" },
    { start: 300, end: 450, text: "智能情绪评估系统" },
    { start: 450, end: 600, text: "AI 守护每一个成长瞬间" },
    { start: 600, end: 900, text: "Neural Baby Monitor · Tech Style" },
  ];

  const current = subtitles.find((s) => frame >= s.start && frame < s.end);
  if (!current) return null;

  const opacity = interpolate(
    frame,
    [current.start, current.start + 15],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        top: 70,
        left: "50%",
        transform: "translateX(-50%)",
        padding: "10px 24px",
        background: `${THEME.dark}90`,
        border: `1px solid ${THEME.border}`,
        borderRadius: 8,
        backdropFilter: "blur(10px)",
        zIndex: 90,
        opacity: opacity,
      }}
    >
      <span
        style={{
          color: THEME.text,
          fontSize: 18,
          letterSpacing: "0.05em",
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
        bottom: 30,
        left: 30,
        right: 30,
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
          background: `linear-gradient(90deg, ${THEME.primary}, ${THEME.secondary}, ${THEME.pink})`,
          borderRadius: 1,
        }}
      />
    </div>
  );
};
