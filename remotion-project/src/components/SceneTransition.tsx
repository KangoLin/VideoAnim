import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from "remotion";

interface SceneTransitionProps {
  durationInFrames: number;
  transitionDuration?: number;
  transitionType?: "fade" | "slide" | "wipe" | "zoom" | "blur";
  children?: React.ReactNode;
}

export const SceneTransition: React.FC<SceneTransitionProps> = ({
  durationInFrames,
  transitionDuration = 30,
  transitionType = "fade",
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const progress = frame / transitionDuration;
  const exitProgress =
    frame > durationInFrames - transitionDuration
      ? (frame - (durationInFrames - transitionDuration)) / transitionDuration
      : 1;

  const enter = Math.min(1, progress);
  const exit = Math.max(0, exitProgress);

  const getStyle = (): React.CSSProperties => {
    switch (transitionType) {
      case "fade":
        return {
          opacity: enter * exit,
        };
      case "slide":
        return {
          opacity: enter * exit,
          transform: `translateX(${(1 - enter) * 100}px) translateX(${(1 - exit) * -100}px)`,
        };
      case "wipe":
        return {
          opacity: enter * exit,
          clipPath: `inset(0 ${(1 - enter) * 100}% 0 0)`,
        };
      case "zoom":
        return {
          opacity: enter * exit,
          transform: `scale(${0.9 + enter * 0.05 + exit * 0.05})`,
        };
      case "blur":
        return {
          opacity: enter * exit,
          filter: `blur(${(1 - enter) * 20}px) blur(${(1 - exit) * 20}px)`,
        };
      default:
        return { opacity: enter * exit };
    }
  };

  return null;
};

export const CrossFade: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
}> = ({ children, durationInFrames, fadeInFrames = 20, fadeOutFrames = 20 }) => {
  const frame = useCurrentFrame();

  const fadeIn = interpolate(frame, [0, fadeInFrames], [0, 1], {
    extrapolateRight: "clamp",
  });

  const fadeOut = interpolate(
    frame,
    [durationInFrames - fadeOutFrames, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const opacity = Math.min(fadeIn, fadeOut);

  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const SlideTransition: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
  direction?: "left" | "right" | "up" | "down";
  distance?: number;
}> = ({ children, durationInFrames, direction = "up", distance = 100 }) => {
  const frame = useCurrentFrame();

  const fadeIn = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  const fadeOut = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const progress = Math.min(fadeIn, fadeOut);

  let transform = "";
  switch (direction) {
    case "left":
      transform = `translateX(${(1 - progress) * distance}px)`;
      break;
    case "right":
      transform = `translateX(${-(1 - progress) * distance}px)`;
      break;
    case "up":
      transform = `translateY(${(1 - progress) * distance}px)`;
      break;
    case "down":
      transform = `translateY(${-(1 - progress) * distance}px)`;
      break;
  }

  return (
    <AbsoluteFill style={{ opacity: progress, transform }}>{children}</AbsoluteFill>
  );
};

export const WipeTransition: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
  wipeColor?: string;
}> = ({ children, durationInFrames, wipeColor = "#6C5CE7" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const wipeProgress = interpolate(frame, [0, 25], [0, 100], {
    extrapolateRight: "clamp",
  });

  const fadeOut = interpolate(
    frame,
    [durationInFrames - 15, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      {children}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: `${wipeProgress - 100}%`,
          width: `${wipeProgress}%`,
          height: "100%",
          background: wipeColor,
          zIndex: 1000,
        }}
      />
    </AbsoluteFill>
  );
};

export const TransitionPresets = {
  fade: "fade",
  crossfade: "fade",
  slideLeft: "slide",
  slideRight: "slide",
  slideUp: "slide",
  slideDown: "slide",
  wipe: "wipe",
  zoom: "zoom",
  blur: "blur",
} as const;