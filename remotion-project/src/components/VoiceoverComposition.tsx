import React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  fadeIn,
  fadeOut,
  Text,
} from "remotion";
import { LottieAnimation } from "./LottieOverlay";
import { SceneTransition } from "./SceneTransition";
import { InfoChart } from "./InfoChart";
import { AnimatedText } from "./TextAnimation";

const SCENES = [
  { id: 1, from: 0, duration: 5, type: "title" },
  { id: 2, from: 5, duration: 5, type: "infographic" },
  { id: 3, from: 10, duration: 5, type: "features" },
  { id: 4, from: 15, duration: 5, type: "outro" },
];

const THEME = {
  primary: "#6C5CE7",
  secondary: "#00D4FF",
  accent: "#FF6B6B",
  gold: "#FFD93D",
  dark: "#0A0A1A",
  light: "#FFFFFF",
  gradientStart: "#1A1A2E",
  gradientEnd: "#16213E",
};

export const VoiceoverComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.dark }}>
      <BackgroundLayer frame={frame} width={width} height={height} />
      
      {SCENES.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.from * fps}
          durationInFrames={scene.duration * fps}
        >
          <SceneRenderer scene={scene} />
        </Sequence>
      ))}

      <Sequence from={0} durationInFrames={60 * 30}>
        <LottieAnimation
          lottieRef="particle-explosion.json"
          style={{
            position: "absolute",
            top: 40,
            right: 40,
            width: 220,
            height: 220,
            opacity: 0.6,
          }}
          loop
        />
      </Sequence>

      <Sequence from={10 * fps} durationInFrames={5 * fps}>
        <LottieAnimation
          lottieRef="confetti.json"
          style={{
            position: "absolute",
            top: 100,
            left: "50%",
            transform: "translateX(-50%)",
            width: 180,
            height: 180,
            opacity: 0.8,
          }}
        />
      </Sequence>

      <Sequence from={15 * fps} durationInFrames={5 * fps}>
        <LottieAnimation
          lottieRef="rocket.json"
          style={{
            position: "absolute",
            bottom: 60,
            right: 80,
            width: 260,
            height: 260,
            opacity: 0.9,
          }}
        />
      </Sequence>

      <Watermark />
    </AbsoluteFill>
  );
};

const BackgroundLayer: React.FC<{ frame: number; width: number; height: number }> = ({
  frame,
  width,
  height,
}) => {
  const { fps } = useVideoConfig();

  const pulse = spring({ frame, fps, config: { damping: 200 } });
  const gradientShift = interpolate(frame, [0, 60 * 30], [0, 360]);

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at ${30 + pulse * 30}% ${20 + pulse * 15}%, ${THEME.gradientStart} 0%, ${THEME.gradientEnd} 50%, ${THEME.dark} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${gradientShift}deg, transparent 40%, ${THEME.primary}11 50%, transparent 60%)`,
          opacity: 0.3,
        }}
      />
      <GridOverlay width={width} height={height} frame={frame} />
    </AbsoluteFill>
  );
};

const GridOverlay: React.FC<{ width: number; height: number; frame: number }> = ({
  width,
  height,
  frame,
}) => {
  const opacity = interpolate(frame, [0, 30], [0, 0.12], {
    extrapolateRight: "clamp",
  });

  return (
    <svg
      width={width}
      height={height}
      style={{
        position: "absolute",
        inset: 0,
        opacity,
      }}
    >
      <defs>
        <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
          <path
            d="M 60 0 L 0 0 0 60"
            fill="none"
            stroke={THEME.primary}
            strokeWidth="0.5"
            opacity="0.4"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
    </svg>
  );
};

const SceneRenderer: React.FC<{ scene: typeof SCENES[0] }> = ({ scene }) => {
  const { fps } = useVideoConfig();
  const durationInFrames = scene.duration * fps;

  return (
    <>
      <SceneTransition durationInFrames={durationInFrames} />
      {scene.type === "title" && <TitleScene />}
      {scene.type === "infographic" && <InfographicScene />}
      {scene.type === "features" && <FeaturesScene />}
      {scene.type === "outro" && <OutroScene />}
    </>
  );
};

const TitleScene: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={fps * 5}>
        <AnimatedText
          text="AI 动画工作流"
          style={{
            position: "absolute",
            top: "20%",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: 32,
            color: THEME.secondary,
            fontFamily: "'Segoe UI', sans-serif",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            opacity: 0.9,
          }}
          startFrame={0}
          stagger={0.05}
        />
      </Sequence>
      <Sequence from={0.5 * fps} durationInFrames={fps * 4.5}>
        <AnimatedText
          text="重新定义口播视频"
          style={{
            position: "absolute",
            top: "35%",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: 108,
            color: THEME.light,
            fontFamily: "'Segoe UI', sans-serif",
            fontWeight: 700,
            letterSpacing: "0.02em",
            textAlign: "center",
            textShadow: `0 0 60px ${THEME.primary}88`,
          }}
          startFrame={0}
          stagger={0.08}
        />
      </Sequence>
      <Sequence from={1.5 * fps} durationInFrames={fps * 3.5}>
        <AnimatedText
          text="用代码驱动的动画 · 让每一个画面都精彩"
          style={{
            position: "absolute",
            top: "55%",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: 30,
            color: THEME.light,
            opacity: 0.7,
            fontFamily: "'Segoe UI', sans-serif",
            letterSpacing: "0.1em",
          }}
          startFrame={0}
          stagger={0.03}
        />
      </Sequence>
      <Sequence from={2 * fps} durationInFrames={fps * 3}>
        <TagPill />
      </Sequence>
    </AbsoluteFill>
  );
};

const TagPill: React.FC = () => {
  return (
    <div
      style={{
        position: "absolute",
        bottom: "20%",
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 28px",
        background: `${THEME.primary}22`,
        border: `1px solid ${THEME.primary}44`,
        borderRadius: 100,
        backdropFilter: "blur(10px)",
      }}
    >
      <div
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: THEME.primary,
          boxShadow: `0 0 10px ${THEME.primary}`,
        }}
      />
      <span
        style={{
          color: THEME.light,
          fontSize: 18,
          fontFamily: "'Segoe UI', sans-serif",
          letterSpacing: "0.05em",
        }}
      >
        Remotion · HyperFrames · Lottie
      </span>
    </div>
  );
};

const InfographicScene: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={150}>
        <div
          style={{
            position: "absolute",
            top: "12%",
            left: "8%",
            fontSize: 42,
            color: THEME.light,
            fontFamily: "'Segoe UI', sans-serif",
            fontWeight: 600,
          }}
        >
          效果数据
        </div>
        <div
          style={{
            position: "absolute",
            top: "calc(12% + 60px)",
            left: "8%",
            fontSize: 22,
            color: THEME.secondary,
            opacity: 0.7,
            fontFamily: "'Segoe UI', sans-serif",
          }}
        >
          实时渲染动画 · 性能指标
        </div>
      </Sequence>
      <Sequence from={0.5 * 30} durationInFrames={135}>
        <InfoChart />
      </Sequence>
    </AbsoluteFill>
  );
};

const FeaturesScene: React.FC = () => {
  const features = [
    { icon: "⚡", title: "实时渲染", desc: "支持 4K 输出，60fps 流畅播放" },
    { icon: "🎨", title: "精美动画", desc: "Lottie 动画库 + GSAP 时间线" },
    { icon: "🧩", title: "组件复用", desc: "React 组件化，易于维护和扩展" },
    { icon: "🤖", title: "AI 驱动", desc: "HyperFrames AI Agent 自动化" },
  ];

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={150}>
        <div
          style={{
            position: "absolute",
            top: "10%",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: 52,
            color: THEME.light,
            fontFamily: "'Segoe UI', sans-serif",
            fontWeight: 700,
            textAlign: "center",
          }}
        >
          核心能力
        </div>
      </Sequence>
      {features.map((f, i) => (
        <Sequence key={i} from={0.3 * 30 + i * 0.15 * 30} durationInFrames={150}>
          <FeatureCard
            index={i}
            icon={f.icon}
            title={f.title}
            desc={f.desc}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const FeatureCard: React.FC<{
  index: number;
  icon: string;
  title: string;
  desc: string;
}> = ({ index, icon, title, desc }) => {
  const { fps } = useVideoConfig();
  const startY = 58 + Math.floor(index / 2) * 16;
  const col = index % 2;
  const startX = col === 0 ? 8 : 52;

  return (
    <div
      style={{
        position: "absolute",
        top: `${startY}%`,
        left: `${startX}%`,
        width: "42%",
        padding: "32px",
        background: `${THEME.primary}15`,
        border: `1px solid ${THEME.primary}33`,
        borderRadius: 24,
        backdropFilter: "blur(20px)",
      }}
    >
      <div
        style={{
          fontSize: 36,
          marginBottom: 16,
        }}
      >
        {icon}
      </div>
      <div
        style={{
          fontSize: 28,
          color: THEME.light,
          fontFamily: "'Segoe UI', sans-serif",
          fontWeight: 600,
          marginBottom: 8,
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontSize: 18,
          color: THEME.light,
          opacity: 0.65,
          fontFamily: "'Segoe UI', sans-serif",
          lineHeight: 1.5,
        }}
      >
        {desc}
      </div>
    </div>
  );
};

const OutroScene: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={fps * 5}>
        <LottieAnimation
          lottieRef="rocket.json"
          style={{
            position: "absolute",
            top: "15%",
            right: "10%",
            width: 220,
            height: 220,
            opacity: 0.9,
          }}
        />
      </Sequence>
      <Sequence from={0} durationInFrames={fps * 5}>
        <div
          style={{
            position: "absolute",
            top: "40%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              fontSize: 96,
              color: THEME.light,
              fontFamily: "'Segoe UI', sans-serif",
              fontWeight: 700,
              textShadow: `0 0 80px ${THEME.primary}`,
              marginBottom: 24,
            }}
          >
            开始创作吧
          </div>
          <div
            style={{
              fontSize: 28,
              color: THEME.secondary,
              opacity: 0.8,
              fontFamily: "'Segoe UI', sans-serif",
              letterSpacing: "0.15em",
            }}
          >
            Let's Create Something Amazing Together
          </div>
        </div>
      </Sequence>
      <Sequence from={fps * 2} durationInFrames={fps * 3}>
        <div
          style={{
            position: "absolute",
            bottom: "15%",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: 20,
            color: THEME.light,
            opacity: 0.5,
            fontFamily: "'Segoe UI', sans-serif",
            letterSpacing: "0.1em",
          }}
        >
          Remotion · HyperFrames · Lottie · 2025
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};

const Watermark: React.FC = () => {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 30,
        left: 40,
        display: "flex",
        alignItems: "center",
        gap: 12,
        opacity: 0.5,
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          background: `linear-gradient(135deg, ${THEME.primary}, ${THEME.secondary})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 14,
          color: "white",
          fontWeight: "bold",
        }}
      >
        R
      </div>
      <span
        style={{
          color: THEME.light,
          fontSize: 14,
          fontFamily: "'Segoe UI', sans-serif",
          letterSpacing: "0.05em",
        }}
      >
        Remotion x HyperFrames
      </span>
    </div>
  );
};