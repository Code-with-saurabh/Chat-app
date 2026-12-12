import React from "react";

const Logo = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <rect width="48" height="48" rx="14" fill="#161616" />
    <path d="M10 14a5 5 0 0 1 5-5h13a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-9l-7 6v-6.600a5 5 0 0 1-2-4Z" fill="#ff7a45" />
    <path d="M22 22h12a5 5 0 0 1 5 5v5a5 5 0 0 1-3 4.600V42l-6.500-5H22a5 5 0 0 1-5-5v-5a5 5 0 0 1 5-5Z" fill="#fff" stroke="#161616" strokeWidth="2" />
    <circle cx="23" cy="29.500" r="2" fill="#161616" />
    <circle cx="28.500" cy="29.500" r="2" fill="#161616" />
    <circle cx="34" cy="29.500" r="2" fill="#161616" />
  </svg>
);

export default Logo;
