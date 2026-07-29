import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

interface AnimatedTextProps {
  text: string;
  style?: React.CSSProperties;
  startFrame?: number;
  stagger?: number;
  fontFamily?: string;
  animation?: "fadeUp" | "fadeDown" | "slideLeft" | "slideRight" | "typewriter";
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  style,
  startFrame = 0,
  stagger = 0.05,
  animation = "fadeUp",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const characters = text.split("");

  const getCharStyle = (index: number): React.CSSProperties => {
    const charStart = startFrame + index * stagger * fps;
    const localFrame = Math.max(0, frame - charStart);

    const opacity = interpolate(localFrame, [0, 8], [0, 1], {
      extrapolateRight: "clamp",
    });

    let transform = "";
    switch (animation) {
      case "fadeUp":
        const yUp = interpolate(localFrame, [0, 12], [30, 0], {
          extrapolateRight: "clamp",
        });
        transform = `translateY(${yUp}px)`;
        break;
      case "fadeDown":
        const yDown = interpolate(localFrame, [0, 12], [-30, 0], {
          extrapolateRight: "clamp",
        });
        transform = `translateY(${yDown}px)`;
        break;
      case "slideLeft":
        const xLeft = interpolate(localFrame, [0, 12], [30, 0], {
          extrapolateRight: "clamp",
        });
        transform = `translateX(${xLeft}px)`;
        break;
      case "slideRight":
        const xRight = interpolate(localFrame, [0, 12], [-30, 0], {
          extrapolateRight: "clamp",
        });
        transform = `translateX(${xRight}px)`;
        break;
      case "typewriter":
        const visible = localFrame > 0;
        return {
          display: visible ? "inline-block" : "none",
        };
    }

    return {
      opacity,
      transform,
      display: "inline-block",
      whiteSpace: "pre",
    };
  };

  return (
    <div
      style={{
        ...style,
        display: "flex",
        flexWrap: "wrap",
        justifyContent:
          (style?.textAlign as string) === "center" ? "center" : "flex-start",
      }}
    >
      {characters.map((char, i) => (
        <span key={i} style={getCharStyle(i)}>
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </div>
  );
};

export const WordByWordText: React.FC<{
  text: string;
  style?: React.CSSProperties;
  startFrame?: number;
  stagger?: number;
}> = ({ text, style, startFrame = 0, stagger = 0.15 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = text.split(" ");

  return (
    <div style={{ ...style, display: "flex", gap: "0.4em", flexWrap: "wrap" }}>
      {words.map((word, i) => {
        const wordStart = startFrame + i * stagger * fps;
        const localFrame = Math.max(0, frame - wordStart);

        const opacity = interpolate(localFrame, [0, 10], [0, 1], {
          extrapolateRight: "clamp",
        });

        const y = interpolate(localFrame, [0, 15], [40, 0], {
          extrapolateRight: "clamp",
        });

        const scale = spring({
          frame: localFrame,
          fps,
          config: { damping: 200, stiffness: 100 },
        });

        return (
          <span
            key={i}
            style={{
              opacity,
              transform: `translateY(${y}px) scale(${0.95 + scale * 0.05})`,
              display: "inline-block",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

export const GradientText: React.FC<{
  text: string;
  style?: React.CSSProperties;
  colors?: string[];
  startFrame?: number;
}> = ({
  text,
  style,
  colors = ["#6C5CE7", "#00D4FF", "#FFD93D"],
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hueShift = interpolate(frame, [0, 60], [0, 360]);

  return (
    <div
      style={{
        ...style,
        background: `linear-gradient(${hueShift}deg, ${colors.join(", ")})`,
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
      }}
    >
      {text}
    </div>
  );
};

export const GlowText: React.FC<{
  text: string;
  style?: React.CSSProperties;
  glowColor?: string;
  glowIntensity?: number;
  pulse?: boolean;
}> = ({ text, style, glowColor = "#6C5CE7", glowIntensity = 20, pulse = true }) => {
  const frame = useCurrentFrame();

  const pulseIntensity = pulse
    ? glowIntensity + Math.sin(frame * 0.1) * (glowIntensity * 0.5)
    : glowIntensity;

  return (
    <div
      style={{
        ...style,
        textShadow: `0 0 ${pulseIntensity}px ${glowColor}, 0 0 ${pulseIntensity * 2}px ${glowColor}88`,
      }}
    >
      {text}
    </div>
  );
};