import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { Lottie } from "@remotion/lottie";

interface LottieAnimationProps {
  lottieRef: string;
  style?: React.CSSProperties;
  loop?: boolean;
  speed?: number;
  startFrame?: number;
  width?: number;
  height?: number;
}

export const LottieAnimation: React.FC<LottieAnimationProps> = ({
  lottieRef,
  style,
  loop = true,
  speed = 1,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: {
      damping: 100,
      stiffness: 100,
      mass: 0.5,
    },
  });

  const opacity = interpolate(
    Math.max(0, frame - startFrame),
    [0, 15, 30],
    [0, 0.8, 1],
    { extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        ...style,
        transform: `scale(${0.6 + scale * 0.4})`,
        opacity,
      }}
    >
      <Lottie
        src={`/lottie/${lottieRef}`}
        loop={loop}
        speed={speed}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
};

export const LottieWithGlow: React.FC<{
  lottieRef: string;
  glowColor?: string;
  glowIntensity?: number;
  style?: React.CSSProperties;
  loop?: boolean;
}> = ({
  lottieRef,
  glowColor = "#6C5CE7",
  glowIntensity = 0.6,
  style,
  loop = true,
}) => {
  return (
    <div
      style={{
        ...style,
        filter: `drop-shadow(0 0 ${30 * glowIntensity}px ${glowColor})`,
      }}
    >
      <LottieAnimation lottieRef={lottieRef} loop={loop} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

export const SequentialLottie: React.FC<{
  items: { lottieRef: string; delay: number }[];
  style?: React.CSSProperties;
}> = ({ items, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <>
      {items.map((item, i) => {
        const visible = frame >= item.delay * fps;
        if (!visible) return null;

        const itemOpacity = interpolate(
          frame - item.delay * fps,
          [0, 10, 30],
          [0, 1, 1],
          { extrapolateRight: "clamp" }
        );

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              ...style,
              opacity: itemOpacity,
            }}
          >
            <LottieAnimation
              lottieRef={item.lottieRef}
              loop
              style={{ width: "100%", height: "100%" }}
            />
          </div>
        );
      })}
    </>
  );
};