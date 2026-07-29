import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import React, { createContext, useContext } from "react";

export interface AnimationEvent {
  id: string;
  time: number;
  type: "text" | "lottie" | "chart" | "transition" | "highlight";
  target: string;
  data?: Record<string, any>;
}

export interface TimelineData {
  voiceoverText: string;
  events: AnimationEvent[];
  scenes: {
    id: number;
    startTime: number;
    duration: number;
    title: string;
    description: string;
    visualType: "title" | "infographic" | "feature" | "outro";
  }[];
}

const DEFAULT_TIMELINE: TimelineData = {
  voiceoverText:
    "大家好，欢迎来到 AI 动画工作流演示。今天我们将展示如何用 Remotion、HyperFrames 和 Lottie 三大工具，为口播视频打造精彩的动画效果。",
  scenes: [
    {
      id: 1,
      startTime: 0,
      duration: 5,
      title: "开场介绍",
      description: "标题动画 + Lottie 粒子特效",
      visualType: "title",
    },
    {
      id: 2,
      startTime: 5,
      duration: 5,
      title: "数据展示",
      description: "动态图表 + 信息卡片",
      visualType: "infographic",
    },
    {
      id: 3,
      startTime: 10,
      duration: 5,
      title: "核心功能",
      description: "特性卡片轮播 + Lottie 礼花",
      visualType: "feature",
    },
    {
      id: 4,
      startTime: 15,
      duration: 5,
      title: "结尾总结",
      description: "火箭升空动画 + 号召行动",
      visualType: "outro",
    },
  ],
  events: [
    { id: "e1", time: 0.2, type: "text", target: "eyebrow", data: { text: "AI 动画工作流" } },
    { id: "e2", time: 0.8, type: "text", target: "titleMain", data: { text: "重新定义口播视频" } },
    { id: "e3", time: 1.8, type: "text", target: "titleSub", data: { text: "用代码驱动的动画，让每一个画面都精彩" } },
    { id: "e4", time: 0.5, type: "lottie", target: "scene1Lottie", data: { file: "particle-explosion.json" } },
    { id: "e5", time: 5.5, type: "chart", target: "barChart", data: { animate: true } },
    { id: "e6", time: 6.0, type: "highlight", target: "metricCard1" },
    { id: "e7", time: 6.5, type: "highlight", target: "metricCard2" },
    { id: "e8", time: 7.0, type: "highlight", target: "metricCard3" },
    { id: "e9", time: 7.5, type: "highlight", target: "metricCard4" },
    { id: "e10", time: 10.3, type: "lottie", target: "confetti", data: { file: "confetti.json" } },
    { id: "e11", time: 10.5, type: "transition", target: "featureCard1" },
    { id: "e12", time: 10.8, type: "transition", target: "featureCard2" },
    { id: "e13", time: 11.1, type: "transition", target: "featureCard3" },
    { id: "e14", time: 11.4, type: "transition", target: "featureCard4" },
    { id: "e15", time: 15.2, type: "lottie", target: "rocket", data: { file: "rocket.json" } },
    { id: "e16", time: 15.5, type: "text", target: "outroTitle", data: { text: "开始创作吧" } },
  ],
};

const TimelineContext = createContext<TimelineData>(DEFAULT_TIMELINE);

export const TimelineProvider: React.FC<{
  data?: TimelineData;
  children: React.ReactNode;
}> = ({ data = DEFAULT_TIMELINE, children }) => {
  return <TimelineContext.Provider value={data}>{children}</TimelineContext.Provider>;
};

export const useTimeline = (): TimelineData => {
  return useContext(TimelineContext);
};

export const useAnimationEvent = (
  eventId: string,
  startTime: number = 0,
  durationInFrames: number = 30
) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeline = useTimeline();

  const event = timeline.events.find((e) => e.id === eventId);
  if (!event) {
    return { active: false, progress: 0, event: null };
  }

  const eventFrame = event.time * fps;
  const relativeFrame = frame - eventFrame;

  if (relativeFrame < 0) {
    return { active: false, progress: 0, event };
  }

  const progress = interpolate(
    relativeFrame,
    [0, durationInFrames],
    [0, 1],
    { extrapolateRight: "clamp" }
  );

  return { active: true, progress, event };
};

export const useSceneProgress = (sceneIndex: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeline = useTimeline();

  const scene = timeline.scenes[sceneIndex];
  if (!scene) return 0;

  const sceneStartFrame = scene.startTime * fps;
  const sceneEndFrame = (scene.startTime + scene.duration) * fps;

  if (frame < sceneStartFrame || frame > sceneEndFrame) {
    return 0;
  }

  return (frame - sceneStartFrame) / (sceneEndFrame - sceneStartFrame);
};

export const useIsInScene = (sceneIndex: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeline = useTimeline();

  const scene = timeline.scenes[sceneIndex];
  if (!scene) return false;

  const sceneStartFrame = scene.startTime * fps;
  const sceneEndFrame = (scene.startTime + scene.duration) * fps;

  return frame >= sceneStartFrame && frame < sceneEndFrame;
};

export const AnimationController: React.FC<{
  eventId: string;
  children: React.ReactNode;
  animation?: "fade" | "slide" | "scale" | "spring";
  durationInFrames?: number;
}> = ({ eventId, children, animation = "fade", durationInFrames = 30 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { active, progress } = useAnimationEvent(eventId, 0, durationInFrames);

  if (!active) return null;

  switch (animation) {
    case "fade":
      return <div style={{ opacity: progress }}>{children}</div>;
    case "slide":
      return (
        <div
          style={{
            opacity: progress,
            transform: `translateY(${(1 - progress) * 40}px)`,
          }}
        >
          {children}
        </div>
      );
    case "scale":
      return (
        <div
          style={{
            opacity: progress,
            transform: `scale(${0.9 + progress * 0.1})`,
          }}
        >
          {children}
        </div>
      );
    case "spring":
      const springProgress = spring({
        frame: frame - eventId.length * fps,
        fps,
        config: { damping: 100, stiffness: 80 },
      });
      return (
        <div
          style={{
            opacity: progress,
            transform: `scale(${0.95 + springProgress * 0.05})`,
          }}
        >
          {children}
        </div>
      );
    default:
      return <>{children}</>;
  }
};

export const createTimelineFromScript = (
  script: string,
  sceneDuration: number = 5
): TimelineData => {
  const sentences = script
    .split(/[。.！!？?\n]/)
    .filter((s) => s.trim().length > 0);

  const scenes = sentences.map((sentence, i) => ({
    id: i + 1,
    startTime: i * sceneDuration,
    duration: sceneDuration,
    title: sentence.slice(0, 15) + (sentence.length > 15 ? "..." : ""),
    description: sentence,
    visualType: (i === 0 ? "title" : i === sentences.length - 1 ? "outro" : i % 2 === 0 ? "infographic" : "feature") as TimelineData["scenes"][0]["visualType"],
  }));

  const events: AnimationEvent[] = [];
  scenes.forEach((scene, i) => {
    events.push({
      id: `scene-${i}-title`,
      time: scene.startTime + 0.2,
      type: "text",
      target: `scene-${i}-title`,
      data: { text: scene.title },
    });
  });

  return {
    voiceoverText: script,
    scenes,
    events,
  };
};