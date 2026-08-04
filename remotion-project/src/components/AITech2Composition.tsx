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
const TOTAL_FRAMES = Math.ceil(49.6 * FPS);

const LAYOUT = {
  redBoxLeft: { x: 40, width: 460 },
  redBoxRight: { x: 1420, width: 460 },
  blueBox: { top: 870, height: 120 },
} as const;

const SCENES = [
  { id: "intro", from: 0, duration: 15 },
  { id: "token", from: 15, duration: 8 },
  { id: "train", from: 23, duration: 14 },
  { id: "truth", from: 37, duration: 13 },
];

export const AITech2Composition: React.FC = () => {
  return (
    <AbsoluteFill>
      <FullVideo />
      <FullAudio />
      <OverlayMask />
      <MainContent />
      <BottomBar />
    </AbsoluteFill>
  );
};

const FullVideo: React.FC = () => (
  <Sequence from={0} durationInFrames={TOTAL_FRAMES}>
    <AbsoluteFill style={{ zIndex: 0 }}>
      <Video
        src={staticFile("baby2_video_original.mp4")}
        startFrom={0}
        endAt={TOTAL_FRAMES}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        playbackRate={1}
      />
    </AbsoluteFill>
  </Sequence>
);

const FullAudio: React.FC = () => (
  <Sequence from={0} durationInFrames={TOTAL_FRAMES}>
    <Audio src={staticFile("baby2_audio.wav")} volume={1} />
  </Sequence>
);

const OverlayMask: React.FC = () => (
  <>
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `linear-gradient(180deg, rgba(10,10,15,0.25) 0%, rgba(10,10,15,0.05) 25%, transparent 50%, rgba(10,10,15,0) 65%, rgba(10,10,15,0.5) 85%, rgba(10,10,15,0.85) 100%)`,
        zIndex: 1,
        pointerEvents: "none",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 520,
        height: 1080,
        background: `linear-gradient(90deg, rgba(10,10,15,0.6) 0%, rgba(10,10,15,0.2) 60%, transparent 100%)`,
        zIndex: 2,
        pointerEvents: "none",
      }}
    />
    <div
      style={{
        position: "absolute",
        right: 0,
        top: 0,
        width: 520,
        height: 1080,
        background: `linear-gradient(270deg, rgba(10,10,15,0.6) 0%, rgba(10,10,15,0.2) 60%, transparent 100%)`,
        zIndex: 2,
        pointerEvents: "none",
      }}
    />
  </>
);

const MainContent: React.FC = () => (
  <AbsoluteFill>
    {SCENES.map((s) => (
      <Sequence key={s.id} from={s.from * FPS} durationInFrames={s.duration * FPS}>
        {s.id === "intro" && <IntroScene />}
        {s.id === "token" && <TokenScene />}
        {s.id === "train" && <TrainScene />}
        {s.id === "truth" && <TruthScene />}
      </Sequence>
    ))}
  </AbsoluteFill>
);

/* ── Shared components ── */

const FadeIn: React.FC<{ frame: number; delay?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  frame, delay = 0, children, style,
}) => {
  const opacity = interpolate(frame, [delay, delay + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = interpolate(frame, [delay, delay + 20], [24, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ opacity, transform: `translateY(${y}px)`, ...style }}>{children}</div>;
};

const RuleTag: React.FC<{ rule: string; frame: number; delay?: number; color?: string }> = ({
  rule, frame, delay = 0, color = THEME.primary,
}) => {
  const opacity = interpolate(frame, [delay, delay + 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.08);
  return (
    <div style={{ opacity, marginBottom: 28, display: "inline-flex", alignItems: "center", gap: 12, padding: "8px 20px", background: `${THEME.dark}85`, border: `1px solid ${color}50`, borderRadius: 6 }}>
      <div style={{ width: 8, height: 8, background: color, borderRadius: "50%", boxShadow: `0 0 8px ${color}` }} />
      <span style={{ fontSize: 18, color, fontFamily: "monospace", letterSpacing: "0.15em" }}>{rule}</span>
    </div>
  );
};

const BigNum: React.FC<{ frame: number; value: string; unit?: string; color?: string; delay?: number; size?: number }> = ({
  frame, value, unit, color = THEME.primary, delay = 8, size = 96,
}) => {
  const opacity = interpolate(frame, [delay, delay + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.08);
  return (
    <div style={{ opacity, display: "flex", alignItems: "baseline", gap: 10 }}>
      <span style={{ fontSize: size, fontWeight: 800, color, textShadow: `0 0 ${30 + glow * 50}px ${color}80`, lineHeight: 1 }}>{value}</span>
      {unit && <span style={{ fontSize: size * 0.4, color, fontWeight: 600 }}>{unit}</span>}
    </div>
  );
};

const ListItem: React.FC<{ frame: number; text: string; color?: string; delay?: number }> = ({
  frame, text, color = THEME.primary, delay = 20,
}) => {
  const opacity = interpolate(frame, [delay, delay + 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ opacity, display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
      <div style={{ width: 6, height: 6, background: color, borderRadius: "50%", marginTop: 9, boxShadow: `0 0 6px ${color}`, flexShrink: 0 }} />
      <span style={{ fontSize: 20, color: THEME.textSecondary, lineHeight: 1.4 }}>{text}</span>
    </div>
  );
};

const CardBox: React.FC<{ children: React.ReactNode; borderColor?: string; glow?: string; style?: React.CSSProperties }> = ({
  children, borderColor = THEME.primary, glow, style,
}) => (
  <div style={{
    background: `${THEME.card}75`,
    border: `1px solid ${borderColor}40`,
    borderRadius: 16,
    padding: "24px 28px",
    boxShadow: glow ? `0 0 ${glow}` : undefined,
    ...style,
  }}>
    {children}
  </div>
);

const MiniBar: React.FC<{ frame: number; label: string; value: number; max?: number; color: string; delay?: number }> = ({
  frame, label, value, max = 100, color, delay = 15,
}) => {
  const progress = interpolate(frame, [delay, delay + 30], [0, (value / max) * 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.1);
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 16, color: THEME.textSecondary }}>{label}</span>
        <span style={{ fontSize: 16, color: THEME.text, fontWeight: 600 }}>{Math.round(progress)}%</span>
      </div>
      <div style={{ height: 14, background: `${THEME.border}80`, borderRadius: 7, overflow: "hidden" }}>
        <div style={{ width: `${progress}%`, height: "100%", background: `linear-gradient(90deg, ${color}60, ${color})`, borderRadius: 7, boxShadow: `0 0 ${8 + glow * 10}px ${color}60` }} />
      </div>
    </div>
  );
};

/* ── Scene 1: Intro (0-15s) ── */
const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: LAYOUT.redBoxLeft.x, top: 140, width: LAYOUT.redBoxLeft.width, zIndex: 20 }}>
        <RuleTag rule="RULE 01 · MYTH" frame={frame} delay={2} color={THEME.warning} />
        <FadeIn frame={frame} delay={8}>
          <div style={{ fontSize: 72, fontWeight: 700, color: THEME.text, lineHeight: 1.1, textShadow: `0 0 40px ${THEME.warning}40` }}>
            AI 不是<br />搜答案
          </div>
        </FadeIn>
        <div style={{ marginTop: 28 }}>
          <ListItem frame={frame} text="很多人以为 AI 在数据库里搜答案" delay={20} color={THEME.warning} />
          <ListItem frame={frame} text="其实本质是预测下一个词" delay={30} color={THEME.primary} />
          <ListItem frame={frame} text="基于概率 逐词生成回复" delay={40} color={THEME.accent} />
        </div>
      </div>

      <div style={{ position: "absolute", left: LAYOUT.redBoxRight.x, top: 160, width: LAYOUT.redBoxRight.width, zIndex: 20 }}>
        <RuleTag rule="CORE CONCEPT" frame={frame} delay={15} color={THEME.primary} />
        <CardBox borderColor={THEME.primary} glow={`30px ${THEME.primary}20`}>
          <div style={{ fontSize: 14, color: THEME.textMuted, fontFamily: "monospace", letterSpacing: "0.15em", marginBottom: 16 }}>
            NEXT TOKEN PREDICTION
          </div>
          <BigNum frame={frame} value="P" unit="(next|context)" color={THEME.primary} delay={20} size={72} />
          <div style={{ marginTop: 20, fontSize: 18, color: THEME.textSecondary, lineHeight: 1.6 }}>
            给定上下文 → 预测最可能的下一个词<br />
            <span style={{ color: THEME.primary }}>概率选词 · 循环输出</span>
          </div>
        </CardBox>
      </div>
    </AbsoluteFill>
  );
};

/* ── Scene 2: Token & Vector (15-23s) ── */
const TokenScene: React.FC = () => {
  const frame = useCurrentFrame();
  const tokenProgress = interpolate(frame, [5, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const attentionPulse = 0.5 + 0.5 * Math.sin(frame * 0.12);

  const tokens = ["AI", "是", "预测", "下一个", "词"];

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: LAYOUT.redBoxLeft.x, top: 140, width: LAYOUT.redBoxLeft.width, zIndex: 20 }}>
        <RuleTag rule="RULE 02 · TOKENIZE" frame={frame} delay={2} color={THEME.secondary} />
        <FadeIn frame={frame} delay={8}>
          <div style={{ fontSize: 64, fontWeight: 700, color: THEME.text, lineHeight: 1.1 }}>
            文字 → 词元 → 向量
          </div>
        </FadeIn>
        <div style={{ marginTop: 24, display: "flex", gap: 8, flexWrap: "wrap" }}>
          {tokens.map((t, i) => {
            const show = interpolate(frame, [10 + i * 8, 18 + i * 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <div key={i} style={{
                opacity: show,
                padding: "8px 18px",
                background: `${THEME.card}80`,
                border: `1px solid ${THEME.secondary}60`,
                borderRadius: 8,
                fontSize: 20,
                color: THEME.secondary,
                fontWeight: 600,
                boxShadow: `0 0 12px ${THEME.secondary}40`,
              }}>
                {t}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 20 }}>
          <ListItem frame={frame} text="语义相近的词在高维空间中靠近" delay={30} color={THEME.secondary} />
          <ListItem frame={frame} text="注意力机制为每个词分配权重" delay={40} color={THEME.primary} />
        </div>
      </div>

      <div style={{ position: "absolute", left: LAYOUT.redBoxRight.x, top: 140, width: LAYOUT.redBoxRight.width, zIndex: 20 }}>
        <RuleTag rule="ATTENTION" frame={frame} delay={15} color={THEME.primary} />
        <CardBox borderColor={THEME.primary} glow={`${20 + attentionPulse * 30}px ${THEME.primary}25`}>
          <div style={{ fontSize: 14, color: THEME.textMuted, fontFamily: "monospace", letterSpacing: "0.15em", marginBottom: 16 }}>
            SELF-ATTENTION
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {tokens.map((t, i) => {
              const weight = interpolate(frame, [20 + i * 6, 35 + i * 6], [0, [85, 72, 95, 68, 60][i]], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 16, color: THEME.textSecondary, width: 60 }}>{t}</span>
                  <div style={{ flex: 1, height: 10, background: `${THEME.border}80`, borderRadius: 5, overflow: "hidden" }}>
                    <div style={{ width: `${weight}%`, height: "100%", background: `linear-gradient(90deg, ${THEME.primary}60, ${THEME.primary})`, borderRadius: 5 }} />
                  </div>
                  <span style={{ fontSize: 14, color: THEME.primary, fontFamily: "monospace", width: 40 }}>{Math.round(weight)}%</span>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 16, fontSize: 16, color: THEME.textMuted }}>
            捕捉长距离依赖
          </div>
        </CardBox>
      </div>
    </AbsoluteFill>
  );
};

/* ── Scene 3: Training (23-37s) ── */
const TrainScene: React.FC = () => {
  const frame = useCurrentFrame();
  const paramCount = interpolate(frame, [10, FPS * 5], [0, 1750], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accuracy = interpolate(frame, [15, FPS * 6], [0, 94], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const loss = interpolate(frame, [15, FPS * 6], [100, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.08);

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: LAYOUT.redBoxLeft.x, top: 140, width: LAYOUT.redBoxLeft.width, zIndex: 20 }}>
        <RuleTag rule="RULE 03 · TRAIN" frame={frame} delay={2} color={THEME.accent} />
        <FadeIn frame={frame} delay={8}>
          <div style={{ fontSize: 64, fontWeight: 700, color: THEME.text, lineHeight: 1.1 }}>
            万亿级文本训练
          </div>
        </FadeIn>
        <div style={{ marginTop: 24 }}>
          <ListItem frame={frame} text="反复预测下一个词" delay={18} color={THEME.accent} />
          <ListItem frame={frame} text="调整参数到精准预判" delay={28} color={THEME.primary} />
          <ListItem frame={frame} text="亿万参数压缩语言规律" delay={38} color={THEME.warning} />
        </div>
        <CardBox borderColor={THEME.accent} style={{ marginTop: 24 }}>
          <div style={{ fontSize: 14, color: THEME.textMuted, marginBottom: 10 }}>参数调优进度</div>
          <div style={{ height: 8, background: `${THEME.border}80`, borderRadius: 4, overflow: "hidden" }}>
            <div style={{
              width: `${Math.min((frame - 10) / 80 * 100, 100)}%`,
              height: "100%",
              background: `linear-gradient(90deg, ${THEME.accent}, ${THEME.primary})`,
              boxShadow: `0 0 10px ${THEME.accent}60`,
            }} />
          </div>
        </CardBox>
      </div>

      <div style={{ position: "absolute", left: LAYOUT.redBoxRight.x, top: 140, width: LAYOUT.redBoxRight.width, zIndex: 20 }}>
        <RuleTag rule="METRICS" frame={frame} delay={12} color={THEME.accent} />
        <CardBox borderColor={THEME.accent} glow={`${20 + glow * 30}px ${THEME.accent}20`}>
          <div style={{ fontSize: 14, color: THEME.textMuted, fontFamily: "monospace", letterSpacing: "0.15em", marginBottom: 20 }}>
            TRAINING STATUS
          </div>
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 14, color: THEME.textMuted, marginBottom: 8 }}>参数规模</div>
            <BigNum frame={frame} value={String(Math.round(paramCount))} unit="亿" color={THEME.accent} delay={10} size={72} />
          </div>
          <MiniBar frame={frame} label="预测准确率" value={accuracy} color={THEME.accent} delay={15} />
          <div style={{ marginTop: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 16, color: THEME.textSecondary }}>损失函数</span>
              <span style={{ fontSize: 16, color: THEME.warning, fontWeight: 600 }}>{Math.round(loss)}%</span>
            </div>
            <div style={{ height: 14, background: `${THEME.border}80`, borderRadius: 7, overflow: "hidden" }}>
              <div style={{ width: `${100 - loss}%`, height: "100%", background: `linear-gradient(90deg, ${THEME.warning}60, ${THEME.warning})`, borderRadius: 7, boxShadow: `0 0 10px ${THEME.warning}60` }} />
            </div>
          </div>
        </CardBox>
      </div>
    </AbsoluteFill>
  );
};

/* ── Scene 4: Truth (37-49s) ── */
const TruthScene: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [FPS * 10, FPS * 13], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.06);

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <div style={{ position: "absolute", left: LAYOUT.redBoxLeft.x, top: 140, width: LAYOUT.redBoxLeft.width, zIndex: 20 }}>
        <RuleTag rule="RULE 04 · TRUTH" frame={frame} delay={2} color={THEME.warning} />
        <FadeIn frame={frame} delay={8}>
          <div style={{ fontSize: 64, fontWeight: 700, color: THEME.text, lineHeight: 1.1 }}>
            回复的真相
          </div>
        </FadeIn>
        <div style={{ marginTop: 24 }}>
          <ListItem frame={frame} text="按上文概率选词 循环输出" delay={18} color={THEME.warning} />
          <ListItem frame={frame} text="直到一句话完成" delay={28} color={THEME.primary} />
          <ListItem frame={frame} text="它并不「知道」 只是压缩规律" delay={38} color={THEME.secondary} />
        </div>
        <FadeIn frame={frame} delay={50}>
          <div style={{ marginTop: 24, fontSize: 20, color: THEME.textSecondary, lineHeight: 1.6, borderLeft: `3px solid ${THEME.accent}`, paddingLeft: 16 }}>
            看懂原理<br />
            <span style={{ color: THEME.accent, fontWeight: 700 }}>才能更理性地使用它</span>
          </div>
        </FadeIn>
      </div>

      <div style={{ position: "absolute", left: LAYOUT.redBoxRight.x, top: 160, width: LAYOUT.redBoxRight.width, zIndex: 20 }}>
        <RuleTag rule="SUMMARY" frame={frame} delay={15} color={THEME.primary} />
        <CardBox borderColor={THEME.primary} glow={`${20 + glow * 30}px ${THEME.primary}20`}>
          <div style={{ fontSize: 14, color: THEME.textMuted, fontFamily: "monospace", letterSpacing: "0.15em", marginBottom: 20 }}>
            HOW LLM WORKS
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", border: `2px solid ${THEME.warning}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: THEME.warning }}>1</div>
              <span style={{ fontSize: 18, color: THEME.textSecondary }}>误解：AI 在搜答案</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", border: `2px solid ${THEME.primary}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: THEME.primary }}>2</div>
              <span style={{ fontSize: 18, color: THEME.textSecondary }}>本质：预测下一个词</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", border: `2px solid ${THEME.accent}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: THEME.accent }}>3</div>
              <span style={{ fontSize: 18, color: THEME.textSecondary }}>训练：压缩语言规律</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", border: `2px solid ${THEME.secondary}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: THEME.secondary }}>4</div>
              <span style={{ fontSize: 18, color: THEME.textSecondary }}>输出：概率选词循环</span>
            </div>
          </div>
        </CardBox>
        <FadeIn frame={frame} delay={60}>
          <div style={{ marginTop: 20, textAlign: "center", fontSize: 22, color: THEME.text, fontWeight: 600, textShadow: `0 0 ${16 + glow * 24}px ${THEME.primary}60` }}>
            理性看待每一次科技浪潮
          </div>
        </FadeIn>
      </div>
    </AbsoluteFill>
  );
};

/* ── Bottom Bar (Subtitles) ── */
const BottomBar: React.FC = () => {
  const frame = useCurrentFrame();
  const subtitles = [
    { start: 0, end: 114, text: "很多人以为 AI 是在数据库里搜答案" },
    { start: 114, end: 262, text: "其实大语言模型的本质是预测下一个词的函数" },
    { start: 262, end: 373, text: "它先把文字拆成词元 转成高维向量" },
    { start: 373, end: 450, text: "让语意相近的词彼此靠近" },
    { start: 450, end: 554, text: "再用注意力机制为上下文的每个词分配权重" },
    { start: 554, end: 610, text: "捕捉长距离依赖" },
    { start: 610, end: 676, text: "这些能力全来自训练" },
    { start: 676, end: 772, text: "在万亿级文本上反复预测下一个词" },
    { start: 772, end: 898, text: "把亿万参数调整到能精准预判语中最合理的词" },
    { start: 913, end: 993, text: "所以它流利回复的真相是" },
    { start: 993, end: 1107, text: "按上文概率选出最合适的词 循环输出" },
    { start: 1107, end: 1162, text: "直到一句话完成" },
    { start: 1162, end: 1208, text: "它并不「知道」" },
    { start: 1208, end: 1292, text: "只是把语言规律压缩进了参数里" },
    { start: 1292, end: 1386, text: "看懂原理才能更理性地使用它" },
    { start: 1386, end: 1418, text: "关注我" },
    { start: 1418, end: 1480, text: "理性看待每一次科技浪潮" },
  ];

  const current = subtitles.find((s) => frame >= s.start && frame < s.end);
  const subtitleOpacity = current
    ? interpolate(frame, [current.start, current.start + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;

  const progress = (frame / TOTAL_FRAMES) * 100;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: LAYOUT.blueBox.top,
        width: 1920,
        height: 1080 - LAYOUT.blueBox.top,
        zIndex: 80,
        background: `linear-gradient(180deg, ${THEME.dark}00 0%, ${THEME.dark}90 20%, ${THEME.dark}95 60%)`,
        pointerEvents: "none",
      }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: 2, background: `linear-gradient(90deg, ${THEME.primary}60, ${THEME.secondary}60, ${THEME.accent}60)`, boxShadow: `0 0 12px ${THEME.primary}40` }} />
      {current && (
        <div style={{ position: "absolute", top: 18, left: 150, right: 150, padding: "18px 40px", background: `${THEME.dark}85`, border: `1px solid ${THEME.border}`, borderRadius: 14, backdropFilter: "blur(10px)", textAlign: "center", opacity: subtitleOpacity }}>
          <span style={{ color: THEME.text, fontSize: 34, fontWeight: 500, letterSpacing: "0.02em" }}>{current.text}</span>
        </div>
      )}
      <div style={{ position: "absolute", bottom: 16, left: 50, right: 50, height: 3, background: THEME.border, borderRadius: 2 }}>
        <div style={{ width: `${Math.min(progress, 100)}%`, height: "100%", background: `linear-gradient(90deg, ${THEME.primary}, ${THEME.secondary}, ${THEME.accent})`, borderRadius: 2, boxShadow: `0 0 12px ${THEME.primary}80` }} />
      </div>
    </div>
  );
};
