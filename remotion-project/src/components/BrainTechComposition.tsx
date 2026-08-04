import React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  interpolate,
  Video,
  Audio,
  staticFile,
} from "remotion";

const THEME = {
  primary: "#FFFFFF",
  accent: "#333333",
  text: "#FFFFFF",
  textSecondary: "rgba(255,255,255,0.8)",
  textMuted: "rgba(255,255,255,0.6)",
  line: "rgba(255,255,255,0.3)",
  dark: "#000000",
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
  { id: "intro", from: 0, duration: 15, rule: "01", title: "宇宙最复杂", subtitle: "的结构" },
  { id: "neuron", from: 15, duration: 13, rule: "02", title: "860亿神经元", subtitle: "2700年才数完" },
  { id: "energy", from: 28, duration: 17, rule: "03", title: "20瓦能耗", subtitle: "只够点亮一个灯泡" },
  { id: "lazy", from: 45, duration: 14, rule: "04", title: "大脑偷懒", subtitle: "90%决定靠系统1" },
];

export const BrainTechComposition: React.FC = () => {
  return (
    <AbsoluteFill>
      <FullVideo />
      <FullAudio />
      <BackgroundFade />
      <MainContent />
      <BottomBar />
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

const BackgroundFade: React.FC = () => {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `linear-gradient(180deg, 
          rgba(0,0,0,0.2) 0%, 
          rgba(0,0,0,0) 30%, 
          rgba(0,0,0,0) 50%, 
          rgba(0,0,0,0) 70%, 
          rgba(0,0,0,0.6) 90%, 
          rgba(0,0,0,0.85) 100%)`,
        zIndex: 1,
        pointerEvents: "none",
      }}
    />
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

const FadeIn: React.FC<{ frame: number; delay?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  frame,
  delay = 0,
  children,
  style,
}) => {
  const opacity = interpolate(frame, [delay, delay + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateY = interpolate(frame, [delay, delay + 20], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ opacity, transform: `translateY(${translateY}px)`, ...style }}>
      {children}
    </div>
  );
};

const MinRuleTag: React.FC<{ rule: string; frame: number; delay?: number }> = ({
  rule,
  frame,
  delay = 0,
}) => {
  const opacity = interpolate(frame, [delay, delay + 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        opacity,
        marginBottom: 32,
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
      <div style={{ width: 24, height: 1, background: THEME.line }} />
      <span style={{ fontSize: 14, color: THEME.textMuted, letterSpacing: "0.1em" }}>
        {rule}
      </span>
    </div>
  );
};

const MinNumber: React.FC<{
  frame: number;
  value: string;
  unit?: string;
  color?: string;
  delay?: number;
  size?: number;
}> = ({ frame, value, unit, color = THEME.text, delay = 10, size = 80 }) => {
  const opacity = interpolate(frame, [delay, delay + 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        opacity,
        display: "flex",
        alignItems: "baseline",
        gap: 8,
      }}
    >
      <span style={{ fontSize: size, fontWeight: 300, color, lineHeight: 1 }}>
        {value}
      </span>
      {unit && (
        <span style={{ fontSize: size * 0.4, color: THEME.textSecondary }}>
          {unit}
        </span>
      )}
    </div>
  );
};

const MinBar: React.FC<{
  frame: number;
  label: string;
  value: number;
  max?: number;
  color?: string;
  delay?: number;
}> = ({ frame, label, value, max = 100, color = THEME.text, delay = 20 }) => {
  const progress = interpolate(frame, [delay, delay + 30], [0, (value / max) * 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontSize: 16, color: THEME.textSecondary }}>{label}</span>
        <span style={{ fontSize: 16, color: THEME.text }}>
          {Math.round(progress)}%
        </span>
      </div>
      <div style={{ height: 2, background: THEME.line }}>
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: color,
          }}
        />
      </div>
    </div>
  );
};

const MinListItem: React.FC<{
  frame: number;
  text: string;
  color?: string;
  delay?: number;
}> = ({ frame, text, color = THEME.text, delay = 25 }) => {
  const opacity = interpolate(frame, [delay, delay + 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        opacity,
        marginBottom: 20,
        paddingBottom: 16,
        borderBottom: `1px solid ${THEME.line}`,
        fontSize: 20,
        color: THEME.textSecondary,
        lineHeight: 1.5,
      }}
    >
      {text}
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
          top: 180,
          width: LAYOUT.redBoxLeft.width,
          zIndex: 20,
        }}
      >
        <MinRuleTag rule={sub.rule} frame={frame} delay={2} />
        <FadeIn frame={frame} delay={8}>
          <div style={{ fontSize: 72, fontWeight: 300, color: THEME.text, lineHeight: 1.1 }}>
            宇宙最复杂
          </div>
        </FadeIn>
        <FadeIn frame={frame} delay={14}>
          <div style={{ fontSize: 72, fontWeight: 300, color: THEME.text, lineHeight: 1.1 }}>
            的结构
          </div>
        </FadeIn>
        <div style={{ marginTop: 40 }}>
          <MinListItem frame={frame} text="重约 1.4 公斤，豆腐般柔软" delay={22} />
          <MinListItem frame={frame} text="却是宇宙已知最复杂的结构" delay={34} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxRight.x,
          top: 200,
          width: LAYOUT.redBoxRight.width,
          zIndex: 20,
        }}
      >
        <FadeIn frame={frame} delay={25}>
          <div style={{ fontSize: 14, color: THEME.textMuted, marginBottom: 12, letterSpacing: "0.1em" }}>
            WEIGHT
          </div>
        </FadeIn>
        <MinNumber frame={frame} value="1.4" unit="KG" delay={30} size={96} />
        <div style={{ marginTop: 40, height: 1, background: THEME.line }} />
        <FadeIn frame={frame} delay={50}>
          <div style={{ marginTop: 32, fontSize: 18, color: THEME.textSecondary, lineHeight: 1.6 }}>
            但这个柔软的器官里<br />
            藏着 <span style={{ color: THEME.text, fontWeight: 500 }}>860 亿</span> 个神经元
          </div>
        </FadeIn>
      </div>
    </AbsoluteFill>
  );
};

const NeuronScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sub = SUB_SCENES[1];
  const countAnimation = interpolate(frame, [0, FPS * 3], [0, 860], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxLeft.x,
          top: 180,
          width: LAYOUT.redBoxLeft.width,
          zIndex: 20,
        }}
      >
        <MinRuleTag rule={sub.rule} frame={frame} delay={2} />
        <FadeIn frame={frame} delay={10}>
          <div style={{ fontSize: 60, fontWeight: 300, color: THEME.text, lineHeight: 1.1 }}>
            860亿神经元
          </div>
        </FadeIn>
        <div style={{ marginTop: 32 }}>
          <MinListItem frame={frame} text="每个神经元约 100 亿突触" delay={18} />
          <MinListItem frame={frame} text="每秒数百万次信号连接" delay={28} />
          <MinListItem frame={frame} text="电脉冲以 430 km/h 传递" delay={38} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxRight.x,
          top: 180,
          width: LAYOUT.redBoxRight.width,
          zIndex: 20,
        }}
      >
        <FadeIn frame={frame} delay={3}>
          <div style={{ fontSize: 14, color: THEME.textMuted, marginBottom: 16, letterSpacing: "0.1em" }}>
            NEURON COUNT
          </div>
        </FadeIn>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <MinNumber frame={frame} value={String(Math.round(countAnimation))} delay={5} size={112} />
          <span style={{ fontSize: 48, color: THEME.text }}>亿</span>
        </div>
        <FadeIn frame={frame} delay={10}>
          <div style={{ fontSize: 18, color: THEME.textSecondary, marginTop: 8 }}>
            个神经元
          </div>
        </FadeIn>

        <div style={{ marginTop: 40, height: 1, background: THEME.line }} />

        <div style={{ display: "flex", gap: 40, marginTop: 32 }}>
          <div>
            <FadeIn frame={frame} delay={35}>
              <div style={{ fontSize: 14, color: THEME.textMuted, marginBottom: 8 }}>信号速度</div>
            </FadeIn>
            <MinNumber frame={frame} value="430" unit="km/h" delay={38} size={36} />
          </div>
          <div>
            <FadeIn frame={frame} delay={42}>
              <div style={{ fontSize: 14, color: THEME.textMuted, marginBottom: 8 }}>突触总数</div>
            </FadeIn>
            <MinNumber frame={frame} value="100" unit="亿" delay={45} size={36} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const EnergyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sub = SUB_SCENES[2];

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxLeft.x,
          top: 180,
          width: LAYOUT.redBoxLeft.width,
          zIndex: 20,
        }}
      >
        <MinRuleTag rule={sub.rule} frame={frame} delay={2} />
        <FadeIn frame={frame} delay={10}>
          <div style={{ fontSize: 60, fontWeight: 300, color: THEME.text, lineHeight: 1.1 }}>
            20瓦能耗
          </div>
        </FadeIn>

        <div style={{ marginTop: 40, textAlign: "center" }}>
          <FadeIn frame={frame} delay={15}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 8 }}>
              <span style={{ fontSize: 160, fontWeight: 200, color: THEME.text, lineHeight: 1 }}>
                20
              </span>
              <span style={{ fontSize: 60, color: THEME.textSecondary }}>W</span>
            </div>
          </FadeIn>
          <FadeIn frame={frame} delay={20}>
            <div style={{ fontSize: 18, color: THEME.textMuted, marginTop: 12 }}>
              大脑静息功耗
            </div>
          </FadeIn>
        </div>

        <div style={{ marginTop: 32 }}>
          <MinListItem frame={frame} text="只够点亮一盏 20W 灯泡" delay={25} />
          <MinListItem frame={frame} text="撑起思考·记忆·情绪" delay={35} />
          <MinListItem frame={frame} text="还有此刻的你" delay={45} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxRight.x,
          top: 180,
          width: LAYOUT.redBoxRight.width,
          zIndex: 20,
        }}
      >
        <FadeIn frame={frame} delay={25}>
          <div style={{ fontSize: 14, color: THEME.textMuted, marginBottom: 24, letterSpacing: "0.1em" }}>
            ENERGY COMPARISON (W)
          </div>
        </FadeIn>
        <MinBar frame={frame} label="大脑" value={20} delay={28} />
        <MinBar frame={frame} label="20W 灯泡" value={20} delay={36} />
        <MinBar frame={frame} label="电脑" value={200} delay={44} />
        <MinBar frame={frame} label="手机充电" value={10} delay={52} />

        <div style={{ marginTop: 40, height: 1, background: THEME.line }} />

        <FadeIn frame={frame} delay={60}>
          <div style={{ marginTop: 32 }}>
            <div style={{ fontSize: 14, color: THEME.textMuted, marginBottom: 8 }}>每日耗能</div>
            <MinNumber frame={frame} value="480" unit="Wh" delay={62} size={48} />
          </div>
        </FadeIn>
      </div>
    </AbsoluteFill>
  );
};

const LazyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sub = SUB_SCENES[3];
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
          top: 180,
          width: LAYOUT.redBoxLeft.width,
          zIndex: 20,
        }}
      >
        <MinRuleTag rule={sub.rule} frame={frame} delay={2} />
        <FadeIn frame={frame} delay={10}>
          <div style={{ fontSize: 60, fontWeight: 300, color: THEME.text, lineHeight: 1.1 }}>
            大脑特别会偷懒
          </div>
        </FadeIn>
        <div style={{ marginTop: 32 }}>
          <MinListItem frame={frame} text="绝大多数决定没过大脑" delay={20} />
          <MinListItem frame={frame} text="走的后台：习惯和直觉" delay={28} />
          <MinListItem frame={frame} text="科学家称之为 系统1" delay={36} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxRight.x,
          top: 180,
          width: LAYOUT.redBoxRight.width,
          zIndex: 20,
        }}
      >
        <FadeIn frame={frame} delay={25}>
          <div style={{ fontSize: 14, color: THEME.textMuted, marginBottom: 24, letterSpacing: "0.1em" }}>
            DECISION SYSTEMS
          </div>
        </FadeIn>
        <MinBar frame={frame} label="系统1 · 直觉" value={system1} delay={28} />
        <FadeIn frame={frame} delay={30}>
          <div style={{ fontSize: 14, color: THEME.textMuted, marginBottom: 16 }}>快速·自动·无意识</div>
        </FadeIn>
        <MinBar frame={frame} label="系统2 · 理性" value={system2} delay={35} />
        <FadeIn frame={frame} delay={37}>
          <div style={{ fontSize: 14, color: THEME.textMuted, marginBottom: 40 }}>缓慢·刻意·费精力</div>
        </FadeIn>

        <div style={{ height: 1, background: THEME.line }} />

        <FadeIn frame={frame} delay={45}>
          <div style={{ marginTop: 32, textAlign: "center" }}>
            <MinNumber frame={frame} value="90%" delay={48} size={72} />
            <FadeIn frame={frame} delay={52}>
              <div style={{ fontSize: 18, color: THEME.textSecondary, marginTop: 8 }}>
                的决定靠系统1
              </div>
            </FadeIn>
          </div>
        </FadeIn>
      </div>
    </AbsoluteFill>
  );
};

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [FPS * 14, FPS * 17], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxLeft.x,
          top: 200,
          width: LAYOUT.redBoxLeft.width,
          zIndex: 20,
        }}
      >
        <MinRuleTag rule="OUTRO" frame={frame} delay={2} />
        <FadeIn frame={frame} delay={8}>
          <div style={{ fontSize: 68, fontWeight: 300, color: THEME.text, lineHeight: 1.1 }}>
            随身携带的宇宙
          </div>
        </FadeIn>
        <FadeIn frame={frame} delay={18}>
          <div style={{ fontSize: 48, fontWeight: 300, color: THEME.textSecondary, marginTop: 16 }}>
            你恰恰是它的主人
          </div>
        </FadeIn>
        <div style={{ marginTop: 40 }}>
          <MinListItem frame={frame} text="860 亿神经元 协同工作" delay={35} />
          <MinListItem frame={frame} text="20W 能耗 点亮思考之光" delay={45} />
          <MinListItem frame={frame} text="1.4KG 宇宙奇迹" delay={55} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: LAYOUT.redBoxRight.x,
          top: 220,
          width: LAYOUT.redBoxRight.width,
          zIndex: 20,
        }}
      >
        <FadeIn frame={frame} delay={25}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 32, fontWeight: 300, color: THEME.text, lineHeight: 1.4 }}>
              正因为没过脑子<br />
              <span style={{ color: THEME.textSecondary }}>才这么高效</span>
            </div>
          </div>
        </FadeIn>

        <div style={{ marginTop: 48, height: 1, background: THEME.line }} />

        <FadeIn frame={frame} delay={60}>
          <div style={{ marginTop: 32, fontSize: 18, color: THEME.textSecondary, lineHeight: 1.8 }}>
            你的大脑就是<br />
            <span style={{ color: THEME.text }}>宇宙中最复杂的结构</span><br />
            而你，就是它的主人
          </div>
        </FadeIn>
      </div>
    </AbsoluteFill>
  );
};

const BottomBar: React.FC = () => {
  const frame = useCurrentFrame();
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

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: LAYOUT.blueBox.top,
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT - LAYOUT.blueBox.top,
        zIndex: 80,
        background: `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.9) 30%)`,
        pointerEvents: "none",
      }}
    >
      {current && (
        <div
          style={{
            position: "absolute",
            top: 30,
            left: 150,
            right: 150,
            textAlign: "center",
            opacity: subtitleOpacity,
          }}
        >
          <span
            style={{
              color: THEME.text,
              fontSize: 36,
              fontWeight: 300,
              letterSpacing: "0.02em",
              lineHeight: 1.5,
            }}
          >
            {current.text}
          </span>
        </div>
      )}
    </div>
  );
};
