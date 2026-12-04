import React from "react";

export default function NeonGlassesIcon({
  variant = "pink",
  size = 68,
  className = "",
  style = {},
}) {
  const isPink = variant === "pink";
  const strokeMain = isPink ? "#e639ff" : "#00d4ff";
  const strokeSecond = isPink ? "#a855f7" : "#38bdf8";
  const glowColor = isPink
    ? "rgba(230, 57, 255, 0.7)"
    : "rgba(0, 212, 255, 0.7)";
  const gradId = `neon-glasses-${variant}-${Math.random().toString(36).slice(2, 7)}`;

  return (
    <svg
      width={size}
      height={Math.round(size * 0.42)}
      viewBox="0 0 160 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        filter: `drop-shadow(0 0 8px ${glowColor}) drop-shadow(0 0 18px ${glowColor})`,
        ...style,
      }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="160" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={strokeMain} />
          <stop offset="100%" stopColor={strokeSecond} />
        </linearGradient>
      </defs>
      {/* Left Lens */}
      <rect
        x="8"
        y="10"
        width="58"
        height="44"
        rx="14"
        stroke={`url(#${gradId})`}
        strokeWidth="6"
        fill={isPink ? "rgba(230, 57, 255, 0.08)" : "rgba(0, 212, 255, 0.08)"}
      />
      {/* Right Lens */}
      <rect
        x="94"
        y="10"
        width="58"
        height="44"
        rx="14"
        stroke={`url(#${gradId})`}
        strokeWidth="6"
        fill={isPink ? "rgba(230, 57, 255, 0.08)" : "rgba(0, 212, 255, 0.08)"}
      />
      {/* Bridge */}
      <path
        d="M66 26C73 19 87 19 94 26"
        stroke={`url(#${gradId})`}
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Top shine accents */}
      <path
        d="M20 20L32 20"
        stroke="#ffffff"
        strokeOpacity="0.65"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M106 20L118 20"
        stroke="#ffffff"
        strokeOpacity="0.65"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
