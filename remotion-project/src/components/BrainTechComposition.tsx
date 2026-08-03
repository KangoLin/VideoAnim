import React, { useRef } from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Video,
  Audio,
  staticFile,
} from "remotion";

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
const TOTAL_FRAMES = Math.ceil(77.485 * FPS);
const CANVAS_WIDTH = 1920;
const CANVAS_HEIGHT = 1080;

const LAYOUT = {
  redBoxLeft: { x: 40, width: 460 },
  redBoxRight: { x: 1420, width: 460 },
  blueBox: { top: 870, height: 120 },
} as const;

const SUB_SCENES = [
  { id: "intro", from: 0, duration: 15, rule: "RULE 01", title: "宇宙最复杂", subtitle: "的结构" },
  { id: "neuron", from: 15, duration: 13, rule: "RULE 02", title: "860亿神经元", subtitle: "2700年才数完" },
  { id: "energy", from: 28, duration: 17, rule: "RULE 03", title: "20瓦能耗", subtitle: "只够点亮一个灯泡" },
  { id: "lazy", from: 45, duration: 14, rule: "RULE 04", title: "大脑偷懒", subtitle: "90%决定靠系统1" },
];

export const BrainTechComposition: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      <FullVideo />
      <FullAudio />
      <VideoOverlayMasks frame={frame} />
      <SidebarAnimations frame={frame} />
      <MainContent />
      <BottomBar frame={frame} />
      <TechHUD frame={frame} />
    </AbsoluteFill>
  );
};

const FullVideo: React.FC = () => {
  return (
    <Sequence from={0} durationInFrames={TOTAL_FRAMES}>
      <AbsoluteFill style={{ zIndex: 0 }}>
        <Video
          src={staticFile("baby_video_original.mp4")}
          startFrom={0}
          endAt={TOTAL_FRAMES}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          playbackRate={1}
        />
      </AbsoluteFill>
    </Sequence>
  );
};

const FullAudio: React.FC = () => {
  return (
    <Sequence from={0} durationInFrames={TOTAL_FRAMES}>
      <Audio src={staticFile("baby_audio.wav")} volume={1} />
    </Sequence>
  );
};

const VideoOverlayMasks: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, 
            rgba(10,10,15,0.3) 0%, 
            rgba(10,10,15,0.1) 20%, 
            rgba(10,10,15,0) 40%, 
            rgba(10,10,15,0) 60%, 
            rgba(10,10,15,0.5) 85%, 
            rgba(10,10,15,0.85) 100%)`,
          zIndex: 1,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 500,
          height: CANVAS_HEIGHT,
          background: `linear-gradient(90deg, rgba(10,10,15,0.7) 0%, rgba(10,10,15,0.3) 60%, transparent 100%)`,
          zIndex: 2,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          width: 500,
          height: CANVAS_HEIGHT,
          background: `linear-gradient(270deg, rgba(10,10,15,0.7) 0%, rgba(10,10,15,0.3) 60%, transparent 100%)`,
          zIndex: 2,
          pointerEvents: "none",
        }}
      />
    </>
  );
};

const SidebarAnimations: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <>
      <LeftSidebarDecor frame={frame} />
      <RightSidebarDecor frame={frame} />
    </>
  );
};

const LeftSidebarDecor: React.FC<{ frame: number }> = ({ frame }) => {
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.05);
  const lines = Array.from({ length: 8 }, (_, i) => ({
    y: 150 + i * 110,
    progress: ((frame * 0.4 + i * 35) % 100) / 100,
    i,
  }));

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 500,
        height: CANVAS_HEIGHT,
        zIndex: 5,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 30,
          top: 100,
          width: 3,
          height: CANVAS_HEIGHT - 200,
          background: `linear-gradient(180deg, transparent, ${THEME.primary}60, ${THEME.primary}30, transparent)`,
          boxShadow: `0 0 30px ${THEME.primary}30`,
        }}
      />
      {lines.map(({ y, progress, i }) => {
        const opacity = 0.3 + 0.3 * Math.sin(frame * 0.08 + i);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 30,
              top: y,
              width: 50 + progress * 300,
              height: 2,
              background: `linear-gradient(90deg, ${THEME.primary}, transparent)`,
              opacity,
              boxShadow: `0 0 5px ${THEME.primary}50`,
            }}
          />
        );
      })}
      {[0, 90, 180, 270].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const r = 80 + glow * 40;
        const cx = 30 + Math.cos(rad) * r;
        const cy = CANVAS_HEIGHT / 2 + Math.sin(rad) * r;
        return (
          <div
            key={angle}
            style={{
              position: "absolute",
              left: cx - 5,
              top: cy - 5,
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: THEME.primary,
              opacity: 0.4 + glow * 0.4,
              boxShadow: `0 0 16px ${THEME.primary}`,
            }}
          />
        );
      })}
    </div>
  );
};

const RightSidebarDecor: React.FC<{ frame: number }> = ({ frame }) => {
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.05);
  const lines = Array.from({ length: 8 }, (_, i) => ({
    y: 150 + i * 110,
    progress: ((frame * 0.4 + i * 35) % 100) / 100,
    i,
  }));

  return (
    <div
      style={{
        position: "absolute",
        right: 0,
        top: 0,
        width: 500,
        height: CANVAS_HEIGHT,
        zIndex: 5,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: 30,
          top: 100,
          width: 3,
          height: CANVAS_HEIGHT - 200,
          background: `linear-gradient(180deg, transparent, ${THEME.secondary}60, ${THEME.secondary}30, transparent)`,
          boxShadow: `0 0 30px ${THEME.secondary}30`,
        }}
      />
      {lines.map(({ y, progress, i }) => {
        const opacity = 0.3 + 0.3 * Math.sin(frame * 0.08 + i);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              right: 30,
              top: y,
              width: 50 + progress * 300,
              height: 2,
              background: `linear-gradient(270deg, ${THEME.secondary}, transparent)`,
              opacity,
              boxShadow: `0 0 5px ${THEME.secondary}50`,
            }}
          />
        );
      })}
    </div>
  );
};

const MainContent: React.FC = () => {
  return (
    <AbsoluteFill>
      {SUB_SCENES.map((sub) => (
        <Sequence key={sub.id} from={sub.from * FPS} durationInFrames={sub.duration * FPS}>
          {sub.id === "intro" && <IntroScene />}
          {sub.id === "neuron" && <NeuronScene />}
          {sub.id === "energy" && <EnergyScene />}
          {sub.id === "lazy" && <LazyScene />}
        </Sequence>
      ))}
      <Sequence from={59 * FPS} durationInFrames={18 * FPS}>
        <OutroScene />
      </Sequence>
    </AbsoluteFill>
  );
};

const AnimatedRuleTag: React.FC<{ rule: string; frame: number; delay?: number; color?: string }> = ({
  rule,
  frame,
  delay = 0,
  color = THEME.primary,
}) => {
  const springIn = spring({ frame: frame - delay, fps: FPS, config: { damping: 14 } });
  const glowPulse = 0.5 + 0.5 * Math.sin(frame * 0.1);

  return (
    <div
      style={{
        opacity: springIn,
        transform: `translateY(${(1 - springIn) * -30}px)`,
        marginBottom: 24,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          padding: "10px 24px",
          background: `${THEME.dark}85`,
          border: `1px solid ${color}60`,
          borderRadius: 6,
          fontSize: 22,
          fontFamily: "monospace",
          color,
          letterSpacing: "0.2em",
          boxShadow: `0 0 ${12 + glowPulse * 16}px ${color}30`,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            background: color,
            borderRadius: "50%",
            boxShadow: `0 0 10px ${color}`,
          }}
        />
        {rule}
      </div>
    </div>
  );
};

const AnimatedNumber: React.FC<{
  frame: number;
  value: string;
  unit?: string;
  color: string;
  delay?: number;
  size?: number;
}> = ({ frame, value, unit, color, delay = 10, size = 100 }) => {
  const springIn = spring({ frame: frame - delay, fps: FPS, config: { damping: 12 } });
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.08);

  return (
    <div
      style={{
        opacity: springIn,
        transform: `translateY(${(1 - springIn) * 40}px) scale(${0.7 + springIn * 0.3})`,
      }}
    >
      <span
        style={{
          fontSize: size,
          fontWeight: 800,
          color,
          textShadow: `0 0 ${40 + glow * 60}px ${color}80`,
          lineHeight: 1,
        }}
      >
        {value}
      </span>
      {unit && (
        <span style={{ fontSize: size * 0.5, color, fontWeight: 600, marginLeft: 6 }}>
          {unit}
        </span>
      )}
    </div>
  );
};

const AnimatedText: React.FC<{
  frame: number;
  text: string;
  color?: string;
  size?: number;
  delay?: number;
  align?: "left" | "right";
}> = ({ frame, text, color = THEME.text, size = 52, delay = 15, align = "left" }) => {
  const springIn = spring({ frame: frame - delay, fps: FPS, config: { damping: 12 } });
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.06);

  return (
    <div
      style={{
        opacity: springIn,
        transform: `translateY(${(1 - springIn) * 30}px)`,
        textAlign: align,
      }}
    >
      <span
        style={{
          fontSize: size,
          color,
          fontWeight: 700,
          lineHeight: 1.2,
          textShadow: `0 0 ${30 + glow * 40}px ${color}60`,
        }}
      >
        {text}
      </span>
    </div>
  );
};

const AnimatedBar: React.FC<{
  frame: number;
  label: string;
  value: number;
  max?: number;
  color: string;
  delay?: number;
}> = ({ frame, label, value, max = 100, color, delay = 20 }) => {
  const progress = interpolate(frame, [delay, delay + 30], [0, (value / max) * 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.1);

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontSize: 20, color: THEME.textSecondary }}>{label}</span>
        <span style={{ fontSize: 22, color: THEME.text, fontWeight: 600 }}>
          {Math.round(progress)}%
        </span>
      </div>
      <div style={{ height: 22, background: `${THEME.border}80`, borderRadius: 11, overflow: "hidden" }}>
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${color}60, ${color})`,
            borderRadius: 11,
            boxShadow: `0 0 ${10 + glow * 14}px ${color}60`,
          }}
        />
      </div>
    </div>
  );
};

const ListItem: React.FC<{
  frame: number;
  text: string;
  color?: string;
  delay?: number;
}> = ({ frame, text, color = THEME.primary, delay = 25 }) => {
  const springIn = spring({ frame: frame - delay, fps: FPS, config: { damping: 14 } });
  return (
    <div
      style={{
        opacity: springIn,
        transform: `translateY(${(1 - springIn) * 20}px)`,
        display: "flex",
        alignItems: "flex-start",
        gap: 14,
        marginBottom: 16,
      }}
    >
      <div
        style={{
          width: 8,
          height: 8,
          background: color,
          borderRadius: "50%",
          marginTop: 10,
          boxShadow: `0 0 8px ${color}`,
          flexShrink: 0,
        }}
      />
      <span style={{ fontSize: 22, color: THEME.textSecondary, lineHeight: 1.4 }}>{text}</span>
    </div>
  );
};

const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sub = SUB_SCENES[0];

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxLeft.x,
          top: 140,
          width: LAYOUT.redBoxLeft.width,
          zIndex: 20,
        }}
      >
        <AnimatedRuleTag rule={sub.rule} frame={frame} delay={2} />
        <AnimatedText frame={frame} text="宇宙最复杂" color={THEME.text} size={80} delay={8} />
        <AnimatedText frame={frame} text="的结构" color={THEME.text} size={80} delay={14} />
        <div style={{ marginTop: 30 }}>
          <ListItem frame={frame} text="1.4 公斤 · 豆腐般柔软" delay={20} />
          <ListItem frame={frame} text="860 亿个神经元" delay={30} />
          <ListItem frame={frame} text="每秒数一个需 2700 年" delay={40} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxRight.x,
          top: 160,
          width: LAYOUT.redBoxRight.width,
          zIndex: 20,
        }}
      >
        <AnimatedRuleTag rule="SPEC" frame={frame} delay={25} color={THEME.secondary} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div
            style={{
              background: `${THEME.card}70`,
              border: `1px solid ${THEME.primary}40`,
              borderRadius: 16,
              padding: "28px 32px",
            }}
          >
            <div style={{ fontSize: 16, color: THEME.textMuted, fontFamily: "monospace", letterSpacing: "0.2em", marginBottom: 14 }}>
              BRAIN WEIGHT
            </div>
            <AnimatedNumber frame={frame} value="1.4" unit="KG" color={THEME.primary} delay={30} size={72} />
          </div>
          <div
            style={{
              background: `${THEME.card}70`,
              border: `1px solid ${THEME.secondary}40`,
              borderRadius: 16,
              padding: "28px 32px",
            }}
          >
            <div style={{ fontSize: 16, color: THEME.textMuted, fontFamily: "monospace", letterSpacing: "0.2em", marginBottom: 14 }}>
              NEURONS
            </div>
            <AnimatedNumber frame={frame} value="860" unit="亿" color={THEME.secondary} delay={40} size={72} />
          </div>
          <div
            style={{
              background: `${THEME.card}70`,
              border: `1px solid ${THEME.accent}40`,
              borderRadius: 16,
              padding: "28px 32px",
            }}
          >
            <div style={{ fontSize: 16, color: THEME.textMuted, fontFamily: "monospace", letterSpacing: "0.2em", marginBottom: 14 }}>
              COUNTING TIME
            </div>
            <AnimatedNumber frame={frame} value="2700" unit="年" color={THEME.accent} delay={50} size={72} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const NeuronScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sub = SUB_SCENES[1];
  const countAnimation = interpolate(frame, [0, FPS * 3], [0, 86], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxLeft.x,
          top: 140,
          width: LAYOUT.redBoxLeft.width,
          zIndex: 20,
        }}
      >
        <AnimatedRuleTag rule={sub.rule} frame={frame} delay={2} />
        <AnimatedText frame={frame} text={sub.title} color={THEME.primary} size={68} delay={10} />
        <div style={{ marginTop: 24 }}>
          <ListItem frame={frame} text="每个神经元约100亿突触" delay={20} />
          <ListItem frame={frame} text="每秒数百万次连接" delay={28} />
          <ListItem frame={frame} text="信号以电脉冲传递" delay={36} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxRight.x,
          top: 140,
          width: LAYOUT.redBoxRight.width,
          zIndex: 20,
        }}
      >
        <div
          style={{
            background: `${THEME.card}75`,
            border: `1px solid ${THEME.primary}50`,
            borderRadius: 20,
            padding: "28px 32px",
            marginBottom: 24,
            boxShadow: `0 0 40px ${THEME.primary}20`,
          }}
        >
          <div style={{ fontSize: 16, color: THEME.textMuted, fontFamily: "monospace", letterSpacing: "0.2em", marginBottom: 16 }}>
            神经元总数
          </div>
          <AnimatedNumber frame={frame} value={String(Math.round(countAnimation))} unit="亿" color={THEME.primary} delay={5} size={96} />
        </div>

        <div
          style={{
            background: `${THEME.card}70`,
            border: `1px solid ${THEME.border}`,
            borderRadius: 18,
            padding: "24px 28px",
            marginBottom: 18,
          }}
        >
          <div style={{ fontSize: 16, color: THEME.textMuted, fontFamily: "monospace", letterSpacing: "0.2em", marginBottom: 18 }}>
            如果每秒数一个
          </div>
          <AnimatedNumber frame={frame} value="2700" unit="年" color={THEME.warning} delay={30} size={68} />
        </div>

        <div
          style={{
            display: "flex",
            gap: 16,
          }}
        >
          <div
            style={{
              flex: 1,
              background: `${THEME.card}70`,
              border: `1px solid ${THEME.accent}30`,
              borderRadius: 16,
              padding: "20px 22px",
            }}
          >
            <div style={{ fontSize: 16, color: THEME.textMuted, marginBottom: 6 }}>信号速度</div>
            <AnimatedNumber frame={frame} value="430" unit="km/h" color={THEME.accent} delay={40} size={40} />
          </div>
          <div
            style={{
              flex: 1,
              background: `${THEME.card}70`,
              border: `1px solid ${THEME.pink}30`,
              borderRadius: 16,
              padding: "20px 22px",
            }}
          >
            <div style={{ fontSize: 16, color: THEME.textMuted, marginBottom: 6 }}>突触数量</div>
            <AnimatedNumber frame={frame} value="100" unit="亿" color={THEME.pink} delay={48} size={40} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const EnergyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sub = SUB_SCENES[2];
  const glowIntensity = 0.5 + 0.5 * Math.sin(frame * 0.08);

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxLeft.x,
          top: 140,
          width: LAYOUT.redBoxLeft.width,
          zIndex: 20,
        }}
      >
        <AnimatedRuleTag rule={sub.rule} frame={frame} delay={2} />
        <AnimatedText frame={frame} text="20瓦能耗" color={THEME.text} size={68} delay={10} />
        <div
          style={{
            marginTop: 20,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 180,
              fontWeight: 800,
              color: THEME.accent,
              textShadow: `0 0 ${60 + glowIntensity * 80}px ${THEME.accent}80`,
              lineHeight: 1,
              opacity: spring({ frame: frame - 15, fps: FPS, config: { damping: 10 } }),
              transform: `scale(${spring({ frame: frame - 15, fps: FPS, config: { damping: 10 } })})`,
            }}
          >
            20
            <span style={{ fontSize: 80 }}>W</span>
          </div>
          <div style={{ fontSize: 22, color: THEME.textSecondary, marginTop: 12 }}>
            大脑静息功耗
          </div>
        </div>
        <div style={{ marginTop: 24 }}>
          <ListItem frame={frame} text="只够点亮一盏 20W 灯泡" delay={22} color={THEME.warning} />
          <ListItem frame={frame} text="撑起思考·记忆·情绪" delay={32} />
          <ListItem frame={frame} text="还有此刻的你" delay={42} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxRight.x,
          top: 140,
          width: LAYOUT.redBoxRight.width,
          zIndex: 20,
        }}
      >
        <AnimatedRuleTag rule="COMPARE" frame={frame} delay={20} color={THEME.accent} />
        <div
          style={{
            background: `${THEME.card}75`,
            border: `1px solid ${THEME.border}`,
            borderRadius: 20,
            padding: "28px 32px",
          }}
        >
          <div style={{ fontSize: 16, color: THEME.textMuted, fontFamily: "monospace", letterSpacing: "0.2em", marginBottom: 20 }}>
            ⚡ 能耗对比 (瓦特)
          </div>
          <AnimatedBar frame={frame} label="大脑" value={20} color={THEME.accent} delay={25} />
          <AnimatedBar frame={frame} label="20W 灯泡" value={20} color={THEME.warning} delay={33} />
          <AnimatedBar frame={frame} label="电脑" value={200} color={THEME.secondary} delay={41} />
          <AnimatedBar frame={frame} label="手机充电" value={10} color={THEME.primary} delay={49} />
        </div>
        <div
          style={{
            background: `${THEME.card}70`,
            border: `1px solid ${THEME.accent}30`,
            borderRadius: 16,
            padding: "24px 28px",
            marginTop: 20,
          }}
        >
          <div style={{ fontSize: 16, color: THEME.textMuted, marginBottom: 10 }}>每日耗能</div>
          <AnimatedNumber frame={frame} value="480" unit="Wh" color={THEME.accent} delay={60} size={52} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const LazyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sub = SUB_SCENES[3];
  const shake = Math.sin(frame * 0.2) * 3;
  const system1 = interpolate(frame, [FPS * 2, FPS * 4], [0, 90], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const system2 = interpolate(frame, [FPS * 2, FPS * 4], [0, 10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxLeft.x,
          top: 140,
          width: LAYOUT.redBoxLeft.width,
          zIndex: 20,
        }}
      >
        <AnimatedRuleTag rule={sub.rule} frame={frame} delay={2} color={THEME.warning} />
        <div
          style={{
            opacity: spring({ frame: frame - 10, fps: FPS, config: { damping: 12 } }),
            transform: `translateX(${shake}px)`,
          }}
        >
          <AnimatedText frame={frame} text="大脑特别会偷懒" color={THEME.text} size={64} delay={12} />
        </div>
        <div style={{ marginTop: 24 }}>
          <ListItem frame={frame} text="绝大多数决定没过大脑" color={THEME.warning} delay={22} />
          <ListItem frame={frame} text="走的后台：习惯和直觉" color={THEME.warning} delay={30} />
          <ListItem frame={frame} text="科学家称之为 系统1" color={THEME.warning} delay={38} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxRight.x,
          top: 140,
          width: LAYOUT.redBoxRight.width,
          zIndex: 20,
        }}
      >
        <AnimatedRuleTag rule="SYSTEM" frame={frame} delay={20} color={THEME.warning} />
        <div
          style={{
            background: `${THEME.card}75`,
            border: `1px solid ${THEME.border}`,
            borderRadius: 20,
            padding: "28px 32px",
          }}
        >
          <div style={{ fontSize: 16, color: THEME.textMuted, fontFamily: "monospace", letterSpacing: "0.2em", marginBottom: 20 }}>
            决策系统分布
          </div>
          <AnimatedBar frame={frame} label="系统1 · 直觉" value={system1} color={THEME.warning} delay={25} />
          <div style={{ fontSize: 16, color: THEME.textMuted, marginBottom: 14 }}>快速·自动·无意识</div>
          <AnimatedBar frame={frame} label="系统2 · 理性" value={system2} color={THEME.primary} delay={25} />
          <div style={{ fontSize: 16, color: THEME.textMuted }}>缓慢·刻意·费精力</div>
        </div>
        <div
          style={{
            textAlign: "center",
            marginTop: 24,
          }}
        >
          <AnimatedNumber frame={frame} value="90%" color={THEME.warning} delay={45} size={80} />
          <div style={{ fontSize: 22, color: THEME.textSecondary, marginTop: 8 }}>
            的决定靠系统1
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = spring({ frame, fps: FPS, config: { damping: 14 } });
  const fadeOut = interpolate(frame, [FPS * 14, FPS * 17], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glowPulse = 0.5 + 0.5 * Math.sin(frame * 0.06);

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxLeft.x,
          top: 180,
          width: LAYOUT.redBoxLeft.width,
          zIndex: 20,
          opacity: fadeIn,
        }}
      >
        <AnimatedRuleTag rule="OUTRO" frame={frame} delay={2} />
        <AnimatedText frame={frame} text="随身携带的宇宙" color={THEME.text} size={72} delay={10} />
        <div style={{ marginTop: 20 }}>
          <AnimatedText frame={frame} text="你恰恰是它的主人" color={THEME.primary} size={56} delay={20} />
        </div>
        <div style={{ marginTop: 30 }}>
          <ListItem frame={frame} text="1.4 公斤 · 宇宙奇迹" delay={50} />
          <ListItem frame={frame} text="860 亿 · 神经之海" delay={60} color={THEME.secondary} />
          <ListItem frame={frame} text="20W · 点亮思考" delay={70} color={THEME.accent} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxRight.x,
          top: 140,
          width: LAYOUT.redBoxRight.width,
          zIndex: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div
            style={{
              background: `${THEME.card}75`,
              border: `1px solid ${THEME.primary}40`,
              borderRadius: 16,
              padding: "22px 28px",
              opacity: spring({ frame: frame - 30, fps: FPS, config: { damping: 14 } }),
            }}
          >
            <div style={{ fontSize: 16, color: THEME.textMuted, marginBottom: 8 }}>WEIGHT</div>
            <AnimatedNumber frame={frame} value="1.4" unit="KG" color={THEME.primary} delay={35} size={56} />
          </div>
          <div
            style={{
              background: `${THEME.card}75`,
              border: `1px solid ${THEME.secondary}40`,
              borderRadius: 16,
              padding: "22px 28px",
              opacity: spring({ frame: frame - 50, fps: FPS, config: { damping: 14 } }),
            }}
          >
            <div style={{ fontSize: 16, color: THEME.textMuted, marginBottom: 8 }}>NEURONS</div>
            <AnimatedNumber frame={frame} value="860" unit="亿" color={THEME.secondary} delay={55} size={56} />
          </div>
          <div
            style={{
              background: `${THEME.card}75`,
              border: `1px solid ${THEME.accent}40`,
              borderRadius: 16,
              padding: "22px 28px",
              opacity: spring({ frame: frame - 70, fps: FPS, config: { damping: 14 } }),
            }}
          >
            <div style={{ fontSize: 16, color: THEME.textMuted, marginBottom: 8 }}>ENERGY</div>
            <AnimatedNumber frame={frame} value="20" unit="W" color={THEME.accent} delay={75} size={56} />
          </div>
          <div
            style={{
              textAlign: "center",
              marginTop: 16,
              opacity: spring({ frame: frame - 100, fps: FPS, config: { damping: 14 } }),
            }}
          >
            <div
              style={{
                fontSize: 24,
                color: THEME.warning,
                fontWeight: 600,
                textShadow: `0 0 ${20 + glowPulse * 30}px ${THEME.warning}60`,
              }}
            >
              它一直都在
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const BottomBar: React.FC<{ frame: number }> = ({ frame }) => {
  const subtitles = [
    { start: 0, end: 196, text: "你有没有想过，我们头顶这个重约1.4公斤" },
    { start: 196, end: 307, text: "摸起来像豆腐一样软的东西" },
    { start: 307, end: 434, text: "竟是宇宙已知最复杂的结构" },
    { start: 434, end: 578, text: "它由860亿个神经元组成" },
    { start: 578, end: 713, text: "这个数字什么概念？如果每秒数一个" },
    { start: 713, end: 844, text: "你需要数2700多年，够神奇的吧" },
    { start: 844, end: 1035, text: "大脑每天消耗的能量，只够点亮一盏20瓦的灯泡" },
    { start: 1035, end: 1099, text: "可就是这点能量" },
    { start: 1099, end: 1231, text: "只撑起了你的思考、记忆、情绪" },
    { start: 1231, end: 1339, text: "还有此刻正在读这段话的你" },
    { start: 1339, end: 1401, text: "它还特别会偷懒" },
    { start: 1401, end: 1482, text: "你做的绝大多数决定" },
    { start: 1482, end: 1557, text: "其实根本没过大脑" },
    { start: 1557, end: 1687, text: "而是走的后台系统习惯和直觉" },
    { start: 1693, end: 1770, text: "科学家管这叫系统一" },
    { start: 1770, end: 1894, text: "所以下次有人夸你做事不过脑子" },
    { start: 1894, end: 1983, text: "你可以理直气壮地回他" },
    { start: 1983, end: 2097, text: "正因为没过脑子，才这么高效" },
    { start: 2097, end: 2224, text: "大脑是我们唯一随身携带的宇宙" },
    { start: 2224, end: 2320, text: "而你恰恰是它的主人" },
  ];

  const current = subtitles.find((s) => frame >= s.start && frame < s.end);

  const subtitleOpacity = current
    ? interpolate(frame, [current.start, current.start + 12], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const progress = ((frame / TOTAL_FRAMES) * 100);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: LAYOUT.blueBox.top,
        width: CANVAS_WIDTH,
        height: LAYOUT.blueBox.height + CANVAS_HEIGHT - (LAYOUT.blueBox.top + LAYOUT.blueBox.height),
        zIndex: 80,
        background: `linear-gradient(180deg, ${THEME.dark}00 0%, ${THEME.dark}90 15%, ${THEME.dark}95 50%, ${THEME.dark}98 100%)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 4,
          background: `linear-gradient(90deg, ${THEME.primary}60, ${THEME.secondary}60, ${THEME.accent}60)`,
          boxShadow: `0 0 16px ${THEME.primary}50`,
        }}
      />
      {current && (
        <div
          style={{
            position: "absolute",
            top: 20,
            left: 150,
            right: 150,
            padding: "20px 50px",
            background: `${THEME.dark}88`,
            border: `1px solid ${THEME.border}`,
            borderRadius: 16,
            backdropFilter: "blur(12px)",
            textAlign: "center",
            opacity: subtitleOpacity,
            boxShadow: `0 0 40px ${THEME.primary}15`,
          }}
        >
          <span
            style={{
              color: THEME.text,
              fontSize: 38,
              letterSpacing: "0.03em",
              fontWeight: 500,
            }}
          >
            {current.text}
          </span>
        </div>
      )}
      <div
        style={{
          position: "absolute",
          bottom: 20,
          left: 60,
          right: 60,
          height: 4,
          backgroundColor: `${THEME.border}`,
          borderRadius: 2,
        }}
      >
        <div
          style={{
            width: `${Math.min(progress, 100)}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${THEME.primary}, ${THEME.secondary}, ${THEME.accent})`,
            borderRadius: 2,
            boxShadow: `0 0 16px ${THEME.primary}80`,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 36,
          right: 60,
          fontSize: 18,
          fontFamily: "monospace",
          color: THEME.textMuted,
        }}
      >
        {String(Math.floor(frame / FPS)).padStart(2, "0")}:{String(frame % FPS).padStart(2, "0")} / {String(Math.floor(TOTAL_FRAMES / FPS)).padStart(2, "0")}:00
      </div>
    </div>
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
          top: 20,
          left: 20,
          width: 60,
          height: 60,
          borderLeft: `3px solid ${THEME.primary}`,
          borderTop: `3px solid ${THEME.primary}`,
          zIndex: 100,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 20,
          right: 20,
          width: 60,
          height: 60,
          borderRight: `3px solid ${THEME.primary}`,
          borderTop: `3px solid ${THEME.primary}`,
          zIndex: 100,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 28,
          left: "50%",
          transform: "translateX(-50%)",
          fontSize: 20,
          fontFamily: "monospace",
          color: THEME.primary,
          letterSpacing: "0.25em",
          padding: "8px 28px",
          background: `${THEME.dark}70`,
          border: `1px solid ${THEME.primary}40`,
          borderRadius: 6,
          zIndex: 100,
        }}
      >
        BRAIN FACTS
      </div>
      <div
        style={{
          position: "absolute",
          top: 32,
          right: 90,
          display: "flex",
          alignItems: "center",
          gap: 16,
          zIndex: 100,
        }}
      >
        <div
          style={{
            width: 8 + pulse * 4,
            height: 8 + pulse * 4,
            borderRadius: "50%",
            backgroundColor: THEME.accent,
            boxShadow: `0 0 16px ${THEME.accent}`,
          }}
        />
        <span style={{ color: THEME.primary, fontSize: 18, fontFamily: "monospace" }}>
          {String(Math.floor(timeSeconds / 60)).padStart(2, "0")}:
          {String(timeSeconds % 60).padStart(2, "0")}
        </span>
      </div>
    </>
  );
};
