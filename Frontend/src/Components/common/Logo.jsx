import React, { useId } from "react";

const Logo = ({ size = 36 }) => {
  const gradientId = useId();

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="1" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <path
        d="M24 3 42 13.500v21L24 45 13 38.600 4 43l3.500-10.500L6 13.500Z"
        fill={`url(#${gradientId})`}
        stroke={`url(#${gradientId})`}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M26.500 11 15 26h8l-2 11 12-16h-8.500Z" fill="#fff" />
    </svg>
  );
};

export default Logo;
