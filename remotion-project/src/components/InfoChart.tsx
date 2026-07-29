import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

const CHART_DATA = [
  { label: "渲染速度", value: 92, unit: "%" },
  { label: "动画流畅度", value: 98, unit: "%" },
  { label: "内存优化", value: 85, unit: "%" },
  { label: "导出质量", value: 96, unit: "%" },
];

const THEME = {
  primary: "#6C5CE7",
  secondary: "#00D4FF",
  accent: "#FF6B6B",
  gold: "#FFD93D",
  dark: "#0A0A1A",
  light: "#FFFFFF",
};

export const InfoChart: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        position: "absolute",
        top: "22%",
        left: "8%",
        width: "84%",
        height: "65%",
        display: "flex",
        gap: 24,
      }}
    >
      <BarChart data={CHART_DATA} frame={frame} fps={fps} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
        {CHART_DATA.map((item, i) => (
          <MetricCard key={i} item={item} index={i} frame={frame} fps={fps} />
        ))}
      </div>
    </div>
  );
};

const BarChart: React.FC<{
  data: typeof CHART_DATA;
  frame: number;
  fps: number;
}> = ({ data, frame, fps }) => {
  const maxHeight = 280;

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: 24,
        padding: 20,
        background: `${THEME.primary}08`,
        border: `1px solid ${THEME.primary}22`,
        borderRadius: 24,
        backdropFilter: "blur(10px)",
      }}
    >
      {data.map((item, i) => {
        const delay = i * 8;
        const localFrame = Math.max(0, frame - delay);

        const heightProgress = spring({
          frame: localFrame,
          fps,
          config: { damping: 100, stiffness: 80 },
        });

        const height = (item.value / 100) * maxHeight * heightProgress;

        return (
          <div
            key={i}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                fontSize: 28,
                color: THEME.light,
                fontWeight: 700,
                fontFamily: "'Segoe UI', sans-serif",
                opacity: interpolate(localFrame, [0, 15], [0, 1], {
                  extrapolateRight: "clamp",
                }),
              }}
            >
              {Math.round(item.value * heightProgress)}%
            </div>
            <div
              style={{
                width: 60,
                height: maxHeight,
                background: `${THEME.light}08`,
                borderRadius: 12,
                overflow: "hidden",
                display: "flex",
                alignItems: "flex-end",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: `${(height / maxHeight) * 100}%`,
                  background: `linear-gradient(180deg, ${getBarColor(i)} 0%, ${getBarColor(i)}44 100%)`,
                  borderRadius: 12,
                  boxShadow: `0 0 20px ${getBarColor(i)}88`,
                  transition: "height 0.1s ease-out",
                }}
              />
            </div>
            <div
              style={{
                fontSize: 14,
                color: THEME.light,
                opacity: 0.7,
                fontFamily: "'Segoe UI', sans-serif",
                textAlign: "center",
              }}
            >
              {item.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const getBarColor = (index: number) => {
  const colors = [THEME.primary, THEME.secondary, THEME.accent, THEME.gold];
  return colors[index % colors.length];
};

const MetricCard: React.FC<{
  item: typeof CHART_DATA[0];
  index: number;
  frame: number;
  fps: number;
}> = ({ item, index, frame, fps }) => {
  const delay = 15 + index * 10;
  const localFrame = Math.max(0, frame - delay);

  const valueProgress = spring({
    frame: localFrame,
    fps,
    config: { damping: 100, stiffness: 80 },
  });

  const currentValue = item.value * valueProgress;

  const opacity = interpolate(localFrame, [0, 10], [0, 1], {
    extrapolateRight: "clamp",
  });

  const translateX = interpolate(localFrame, [0, 15], [40, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        padding: "20px 24px",
        background: `${THEME.primary}10`,
        border: `1px solid ${THEME.primary}33`,
        borderRadius: 16,
        opacity,
        transform: `translateX(${translateX}px)`,
        backdropFilter: "blur(10px)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <span
          style={{
            fontSize: 18,
            color: THEME.light,
            fontFamily: "'Segoe UI', sans-serif",
            fontWeight: 500,
          }}
        >
          {item.label}
        </span>
        <span
          style={{
            fontSize: 24,
            color: getBarColor(index),
            fontWeight: 700,
            fontFamily: "'Segoe UI', sans-serif",
          }}
        >
          {Math.round(currentValue)}
          {item.unit}
        </span>
      </div>
      <div
        style={{
          height: 8,
          background: `${THEME.light}15`,
          borderRadius: 4,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${valueProgress * 100}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${getBarColor(index)}, ${getBarColor(index)}aa)`,
            borderRadius: 4,
            transition: "width 0.1s ease-out",
          }}
        />
      </div>
    </div>
  );
};

export const LineChart: React.FC<{
  points?: number[];
  width?: number;
  height?: number;
  color?: string;
}> = ({
  points = [30, 50, 45, 70, 60, 85, 75, 90, 80, 95],
  width = 500,
  height = 200,
  color = THEME.primary,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const padding = 40;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const getPoint = (index: number, totalPoints: number) => {
    const x = padding + (index / (totalPoints - 1)) * chartWidth;
    const y = padding + chartHeight - (points[index] / 100) * chartHeight;
    return { x, y };
  };

  const totalPoints = points.length;

  const pathProgress = interpolate(frame, [0, 30], [0, totalPoints - 1], {
    extrapolateRight: "clamp",
  });

  const currentPointIndex = Math.floor(pathProgress);
  const pathD = points
    .slice(0, currentPointIndex + 1)
    .map((_, i) => {
      const p = getPoint(i, totalPoints);
      return `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`;
    })
    .join(" ");

  return (
    <svg width={width} height={height}>
      {[0, 25, 50, 75, 100].map((val) => {
        const y = padding + chartHeight - (val / 100) * chartHeight;
        return (
          <g key={val}>
            <line
              x1={padding}
              y1={y}
              x2={width - padding}
              y2={y}
              stroke={THEME.light}
              strokeOpacity={0.1}
              strokeWidth={1}
            />
            <text
              x={padding - 10}
              y={y + 4}
              fill={THEME.light}
              fillOpacity={0.4}
              fontSize={11}
              textAnchor="end"
            >
              {val}%
            </text>
          </g>
        );
      })}
      <defs>
        <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={color} />
          <stop offset="100%" stopColor={THEME.secondary} />
        </linearGradient>
      </defs>
      {pathD && (
        <>
          <path
            d={`${pathD} L ${getPoint(currentPointIndex, totalPoints).x} ${height - padding} L ${padding} ${height - padding} Z`}
            fill={`url(#lineGradient)`}
            fillOpacity={0.2}
          />
          <path
            d={pathD}
            fill="none"
            stroke="url(#lineGradient)"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {points.slice(0, currentPointIndex + 1).map((_, i) => {
        const p = getPoint(i, totalPoints);
        return (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={i === currentPointIndex ? 6 : 4}
            fill={color}
            fillOpacity={i === currentPointIndex ? 1 : 0.7}
          />
        );
      })}
    </svg>
  );
};

export const DonutChart: React.FC<{
  segments?: { label: string; value: number; color: string }[];
  size?: number;
}> = ({
  segments = [
    { label: "渲染", value: 40, color: THEME.primary },
    { label: "动画", value: 30, color: THEME.secondary },
    { label: "后期", value: 20, color: THEME.accent },
    { label: "其他", value: 10, color: THEME.gold },
  ],
  size = 200,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const center = size / 2;
  const radius = size / 2 - 10;
  const strokeWidth = 20;
  const circumference = 2 * Math.PI * radius;

  const total = segments.reduce((sum, s) => sum + s.value, 0);

  let accumulated = 0;

  return (
    <svg width={size} height={size}>
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke={`${THEME.light}11`}
        strokeWidth={strokeWidth}
      />
      {segments.map((segment, i) => {
        const progress = spring({
          frame: Math.max(0, frame - i * 10),
          fps,
          config: { damping: 100 },
        });

        const segmentLength = (segment.value / total) * circumference;
        const dashOffset = circumference * (1 - (accumulated / total) - (segment.value / total) * progress);
        const rotation = -90 + (accumulated / total) * 360;

        accumulated += segment.value;

        return (
          <circle
            key={i}
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={segment.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${segmentLength} ${circumference}`}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            transform={`rotate(${rotation} ${center} ${center})`}
            style={{ transition: "stroke-dashoffset 0.1s ease-out" }}
          />
        );
      })}
      <text
        x={center}
        y={center - 5}
        textAnchor="middle"
        fill={THEME.light}
        fontSize={28}
        fontWeight="700"
      >
        {total}%
      </text>
      <text
        x={center}
        y={center + 20}
        textAnchor="middle"
        fill={THEME.light}
        fillOpacity={0.5}
        fontSize={12}
      >
        总占比
      </text>
    </svg>
  );
};