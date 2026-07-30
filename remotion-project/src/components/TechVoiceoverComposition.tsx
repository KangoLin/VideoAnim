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

const THEME = {
  primary: "#00F5FF",
  secondary: "#BD00FF",
  accent: "#00FF88",
  warning: "#FFB800",
  dark: "#0a0a0f",
  card: "#111118",
  border: "#1a1a2e",
  text: "#FFFFFF",
  textSecondary: "rgba(255,255,255,0.7)",
  textMuted: "rgba(255,255,255,0.5)",
};

const SCENES = [
  { id: 1, from: 0, duration: 5, type: "intro", title: "AI 革命浪潮" },
  { id: 2, from: 5, duration: 7, type: "points" },
  { id: 3, from: 12, duration: 6, type: "data" },
  { id: 4, from: 18, duration: 6, type: "outro" },
];

const POINTS = [
  { icon: "⚡", title: "智能编程", desc: "AI 辅助代码生成" },
  { icon: "🎨", title: "创意加速", desc: "动画设计一键生成" },
  { icon: "📊", title: "决策升级", desc: "数据驱动洞察" },
];

const DATA_STATS = [
  { value: "45%", label: "效率提升", color: THEME.primary },
  { value: "3x", label: "产出增长", color: THEME.secondary },
  { value: "90%", label: "准确率", color: THEME.accent },
];

const useFadeIn = (startFrame: number, duration: number) => {
  const frame = useCurrentFrame();
  return interpolate(
    frame,
    [startFrame, startFrame + duration],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
};

export const TechVoiceoverComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.dark }}>
      <BackgroundLayer frame={frame} width={width} height={height} />
      
      <PiPVideo />
      
      <MainContent />
      
      <HUDOverlay frame={frame} />
      
      <SubtitleBar frame={frame} />
      
      <ProgressBar frame={frame} />
    </AbsoluteFill>
  );
};

const BackgroundLayer: React.FC<{ frame: number; width: number; height: number }> = ({
  frame,
  width,
  height,
}) => {
  const gradientShift = interpolate(frame, [0, 1800], [0, 360]);
  const pulse = spring({ frame, fps: 30, config: { damping: 200 } });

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
          background: `conic-gradient(from ${gradientShift}deg at 20% 50%, transparent 0%, ${THEME.primary}15 10%, transparent 20%, ${THEME.secondary}10 30%, transparent 40%)`,
          opacity: 0.4,
        }}
      />
      <GridBackground width={width} height={height} />
      <Lottie
        animationData={geometricData}
        loop
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          opacity: 0.08,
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
      style={{
        position: "absolute",
        inset: 0,
        opacity: 0.1,
      }}
    >
      <defs>
        <pattern id="techGrid" width="80" height="80" patternUnits="userSpaceOnUse">
          <path
            d="M 80 0 L 0 0 0 80"
            fill="none"
            stroke={THEME.primary}
            strokeWidth="0.5"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#techGrid)" />
    </svg>
  );
};

const PiPVideo: React.FC = () => {
  return (
    <Sequence from={0} durationInFrames={30 * 30}>
      <div
        style={{
          position: "absolute",
          bottom: 120,
          right: 60,
          width: 360,
          height: 640,
          borderRadius: 16,
          overflow: "hidden",
          border: `2px solid ${THEME.primary}`,
          boxShadow: `0 0 30px ${THEME.primary}40, 0 0 60px ${THEME.primary}20`,
          zIndex: 50,
        }}
      >
        <Video
          src={staticFile("source_video_fixed.mp4")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center top",
          }}
          playbackRate={1}
        />
        <PiPOverlay />
        <Sequence from={0} durationInFrames={30 * 30}>
          <Lottie
            animationData={radarData}
            loop
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 60,
              height: 60,
              opacity: 0.6,
            }}
          />
        </Sequence>
      </div>
    </Sequence>
  );
};

const PiPOverlay: React.FC = () => {
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 12,
          left: 12,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: "#FF0000",
            boxShadow: "0 0 8px #FF0000",
          }}
        />
        <span
          style={{
            color: "#FF0000",
            fontSize: 12,
            fontFamily: "'Segoe UI', monospace",
            fontWeight: 700,
          }}
        >
          LIVE
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 12,
          right: 12,
          padding: "4px 8px",
          backgroundColor: `${THEME.accent}30`,
          border: `1px solid ${THEME.accent}`,
          borderRadius: 4,
          fontSize: 10,
          color: THEME.accent,
          fontFamily: "'Segoe UI', monospace",
        }}
      >
        ONLINE
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 2,
          background: `linear-gradient(90deg, ${THEME.primary}, ${THEME.secondary})`,
        }}
      />
    </>
  );
};

const MainContent: React.FC = () => {
  return (
    <AbsoluteFill>
      {SCENES.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.from * 30}
          durationInFrames={scene.duration * 30}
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
      return <IntroScene title={scene.title} />;
    case "points":
      return <PointsScene />;
    case "data":
      return <DataScene />;
    case "outro":
      return <OutroScene />;
    default:
      return null;
  }
};

const IntroScene: React.FC<{ title: string }> = ({ title }) => {
  const { fps } = useVideoConfig();
  const opacity1 = useFadeIn(0, 30);
  const opacity2 = useFadeIn(1, 45);
  const opacity3 = useFadeIn(2, 60);
  
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={fps * 5}>
        <div
          style={{
            position: "absolute",
            top: "18%",
            left: "8%",
            fontSize: 24,
            color: THEME.primary,
            fontFamily: "'Segoe UI', monospace",
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            opacity: opacity1,
          }}
        >
          TZFILM · TECH STYLE
        </div>
      </Sequence>
      <Sequence from={1} durationInFrames={fps * 4}>
        <div
          style={{
            position: "absolute",
            top: "28%",
            left: "8%",
            fontSize: 88,
            color: THEME.text,
            fontFamily: "'Segoe UI', sans-serif",
            fontWeight: 700,
            lineHeight: 1.1,
            textShadow: `0 0 40px ${THEME.primary}60`,
            opacity: opacity2,
          }}
        >
          {title}
        </div>
      </Sequence>
      <Sequence from={2} durationInFrames={fps * 3}>
        <div
          style={{
            position: "absolute",
            top: "45%",
            left: "8%",
            fontSize: 28,
            color: THEME.textSecondary,
            fontFamily: "'Segoe UI', sans-serif",
            letterSpacing: "0.05em",
            opacity: opacity3,
          }}
        >
          探索 AI 如何重塑内容创作
        </div>
      </Sequence>
      <Sequence from={2.5 * fps} durationInFrames={fps * 2.5}>
        <Lottie
          animationData={dodecahedronData}
          loop
          style={{
            position: "absolute",
            bottom: "25%",
            left: "8%",
            width: 150,
            height: 150,
            opacity: 0.8,
          }}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

const PointsScene: React.FC = () => {
  const { fps } = useVideoConfig();
  const titleOpacity = useFadeIn(0, 30);
  
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={fps * 7}>
        <div
          style={{
            position: "absolute",
            top: "15%",
            left: "8%",
            fontSize: 48,
            color: THEME.text,
            fontFamily: "'Segoe UI', sans-serif",
            fontWeight: 700,
            opacity: titleOpacity,
          }}
        >
          核心能力
        </div>
      </Sequence>
      {POINTS.map((point, index) => (
        <Sequence key={index} from={0.5 * fps + index * 1.5 * fps} durationInFrames={fps * 5}>
          <PointCard point={point} index={index} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const PointCard: React.FC<{ point: typeof POINTS[0]; index: number }> = ({ point, index }) => {
  const topPosition = 30 + index * 20;
  const opacity = useFadeIn(0, 20);
  
  return (
    <div
      style={{
        position: "absolute",
        top: `${topPosition}%`,
        left: "8%",
        width: 600,
        padding: "28px 32px",
        background: `${THEME.card}90`,
        border: `1px solid ${THEME.border}`,
        borderRadius: 12,
        backdropFilter: "blur(20px)",
        boxShadow: `0 4px 30px rgba(0, 0, 0, 0.3)`,
        opacity: opacity,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 12,
            background: `linear-gradient(135deg, ${THEME.primary}30, ${THEME.secondary}30)`,
            border: `1px solid ${THEME.primary}40`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
          }}
        >
          {point.icon}
        </div>
        <div>
          <div
            style={{
              fontSize: 28,
              color: THEME.text,
              fontFamily: "'Segoe UI', sans-serif",
              fontWeight: 600,
              marginBottom: 4,
            }}
          >
            {point.title}
          </div>
          <div
            style={{
              fontSize: 18,
              color: THEME.textSecondary,
              fontFamily: "'Segoe UI', sans-serif",
            }}
          >
            {point.desc}
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 2,
          background: `linear-gradient(90deg, ${THEME.primary}, ${THEME.secondary}, transparent)`,
          borderRadius: "0 0 12px 12px",
        }}
      />
    </div>
  );
};

const DataScene: React.FC = () => {
  const { fps } = useVideoConfig();
  const titleOpacity = useFadeIn(0, 30);
  
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={fps * 6}>
        <div
          style={{
            position: "absolute",
            top: "15%",
            left: "8%",
            fontSize: 48,
            color: THEME.text,
            fontFamily: "'Segoe UI', sans-serif",
            fontWeight: 700,
            opacity: titleOpacity,
          }}
        >
          数据说话
        </div>
      </Sequence>
      <Sequence from={0.5 * fps} durationInFrames={fps * 5.5}>
        <DataStats />
      </Sequence>
      <Sequence from={2 * fps} durationInFrames={fps * 4}>
        <Lottie
          animationData={loadingData}
          loop
          style={{
            position: "absolute",
            top: "65%",
            left: "8%",
            width: 400,
            height: 80,
            opacity: 0.7,
          }}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

const DataStats: React.FC = () => {
  const frame = useCurrentFrame();
  
  return (
    <div
      style={{
        position: "absolute",
        top: "35%",
        left: "8%",
        display: "flex",
        gap: 40,
      }}
    >
      {DATA_STATS.map((stat, index) => {
        const opacity = interpolate(
          frame,
          [index * 10, index * 10 + 30],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        
        return (
          <div
            key={index}
            style={{
              width: 200,
              padding: "32px 24px",
              background: `${THEME.card}90`,
              border: `1px solid ${THEME.border}`,
              borderRadius: 16,
              textAlign: "center",
              opacity: opacity,
            }}
          >
            <div
              style={{
                fontSize: 56,
                color: stat.color,
                fontFamily: "'Segoe UI', sans-serif",
                fontWeight: 800,
                textShadow: `0 0 30px ${stat.color}60`,
                marginBottom: 8,
              }}
            >
              {stat.value}
            </div>
            <div
              style={{
                fontSize: 16,
                color: THEME.textSecondary,
                fontFamily: "'Segoe UI', sans-serif",
                letterSpacing: "0.1em",
              }}
            >
              {stat.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const OutroScene: React.FC = () => {
  const { fps } = useVideoConfig();
  const titleOpacity = useFadeIn(0, 45);
  const subtitleOpacity = useFadeIn(1.5 * 30, 60);
  
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={fps * 6}>
        <div
          style={{
            position: "absolute",
            top: "25%",
            left: "8%",
            fontSize: 72,
            color: THEME.text,
            fontFamily: "'Segoe UI', sans-serif",
            fontWeight: 700,
            textShadow: `0 0 50px ${THEME.primary}80`,
            opacity: titleOpacity,
          }}
        >
          拥抱 AI，驾驭未来
        </div>
      </Sequence>
      <Sequence from={1.5 * fps} durationInFrames={fps * 4.5}>
        <div
          style={{
            position: "absolute",
            top: "40%",
            left: "8%",
            fontSize: 24,
            color: THEME.textSecondary,
            fontFamily: "'Segoe UI', sans-serif",
            letterSpacing: "0.1em",
            opacity: subtitleOpacity,
          }}
        >
          Remotion · Lottie · Tech Style
        </div>
      </Sequence>
      <Sequence from={0} durationInFrames={fps * 6}>
        <Lottie
          animationData={starburstData}
          loop
          style={{
            position: "absolute",
            top: "10%",
            right: "35%",
            width: 200,
            height: 200,
            opacity: 0.9,
          }}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

const HUDOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const timeSeconds = Math.floor(frame / fps);
  
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 40,
          left: 40,
          width: 80,
          height: 80,
          borderLeft: `2px solid ${THEME.primary}`,
          borderTop: `2px solid ${THEME.primary}`,
          zIndex: 100,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 40,
          right: 40,
          width: 80,
          height: 80,
          borderRight: `2px solid ${THEME.primary}`,
          borderTop: `2px solid ${THEME.primary}`,
          zIndex: 100,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 160,
          left: 40,
          width: 80,
          height: 80,
          borderLeft: `2px solid ${THEME.primary}`,
          borderBottom: `2px solid ${THEME.primary}`,
          zIndex: 100,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 160,
          right: 40,
          width: 80,
          height: 80,
          borderRight: `2px solid ${THEME.primary}`,
          borderBottom: `2px solid ${THEME.primary}`,
          zIndex: 100,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 50,
          right: 140,
          color: THEME.primary,
          fontSize: 14,
          fontFamily: "'Segoe UI', monospace",
          letterSpacing: "0.1em",
          zIndex: 100,
        }}
      >
        REC · {String(Math.floor(timeSeconds / 60)).padStart(2, "0")}:{String(timeSeconds % 60).padStart(2, "0")}
      </div>
    </>
  );
};

const SubtitleBar: React.FC<{ frame: number }> = ({ frame }) => {
  const subtitles = [
    { start: 0, end: 150, text: "AI 正在重塑内容创作的方式" },
    { start: 150, end: 360, text: "智能编程让代码生成更高效" },
    { start: 360, end: 540, text: "数据驱动决策，让洞察更清晰" },
    { start: 540, end: 720, text: "拥抱 AI，驾驭未来" },
  ];
  
  const currentSubtitle = subtitles.find(
    (s) => frame >= s.start && frame < s.end
  );
  
  if (!currentSubtitle) return null;
  
  const opacity = interpolate(
    frame,
    [currentSubtitle.start, currentSubtitle.start + 15],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  
  return (
    <div
      style={{
        position: "absolute",
        bottom: 100,
        left: "50%",
        transform: "translateX(-50%)",
        padding: "12px 28px",
        background: "rgba(10, 10, 15, 0.85)",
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
          fontSize: 22,
          fontFamily: "'Segoe UI', sans-serif",
          letterSpacing: "0.03em",
        }}
      >
        {currentSubtitle.text}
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
        bottom: 60,
        left: 60,
        right: 60,
        height: 3,
        backgroundColor: `${THEME.border}`,
        borderRadius: 2,
        overflow: "hidden",
        zIndex: 90,
      }}
    >
      <div
        style={{
          width: `${progress}%`,
          height: "100%",
          background: `linear-gradient(90deg, ${THEME.primary}, ${THEME.secondary})`,
          borderRadius: 2,
        }}
      />
    </div>
  );
};
