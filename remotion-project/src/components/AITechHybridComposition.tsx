import React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  interpolate,
  OffthreadVideo,
  Audio,
  staticFile,
} from "remotion";

/**
 * Hybrid v3: HyperFrames renders EVERYTHING (video + visual layer + animations)
 * Remotion only adds: frame-precise subtitles + original audio
 *
 * No more ffmpeg compositing needed!
 */

const FPS = 30;
const TOTAL_FRAMES = Math.ceil(49.6 * FPS);

const SUBTITLES = [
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

export const AITechHybridComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* HyperFrames output: original video + all visual animations */}
      <Sequence from={0} durationInFrames={TOTAL_FRAMES}>
        <AbsoluteFill>
          <OffthreadVideo
            src={staticFile("hf_final.mp4")}
            startFrom={0}
            endAt={TOTAL_FRAMES}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      </Sequence>

      {/* Original audio (HyperFrames render has no audio) */}
      <Sequence from={0} durationInFrames={TOTAL_FRAMES}>
        <Audio src={staticFile("baby2_audio.wav")} volume={1} />
      </Sequence>

      {/* Subtitles (Remotion's job: frame-precise timing) */}
      <SubtitleLayer />
    </AbsoluteFill>
  );
};

const SubtitleLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const current = SUBTITLES.find((s) => frame >= s.start && frame < s.end);

  let opacity = 0;
  if (current) {
    const fadeIn = interpolate(frame, [current.start, current.start + 10], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    });
    const fadeOut = interpolate(frame, [current.end - 10, current.end], [1, 0], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    });
    opacity = Math.min(fadeIn, fadeOut);
  }

  const translateY = current
    ? interpolate(frame, [current.start, current.start + 15], [10, 0], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })
    : 0;

  return (
    <AbsoluteFill style={{ zIndex: 100, pointerEvents: "none" }}>
      {current && (
        <div
          style={{
            position: "absolute",
            bottom: 70,
            left: 150,
            right: 150,
            textAlign: "center",
            opacity,
            transform: `translateY(${translateY}px)`,
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: "16px 40px",
              background: "rgba(0,0,0,0.7)",
              borderRadius: 12,
              backdropFilter: "blur(8px)",
              color: "#FFFFFF",
              fontSize: 36,
              fontWeight: 500,
              letterSpacing: "0.02em",
              textShadow: "0 2px 8px rgba(0,0,0,0.8)",
            }}
          >
            {current.text}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
