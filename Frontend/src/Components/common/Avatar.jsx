import React, { useState } from "react";

const getInitials = (name) => {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

// Soft background + readable text, picked from the user's name.
const colors = [
  ["#fde8ec", "#8a2338"], ["#e3f6dc", "#2b6a1c"], ["#fdf1cf", "#7a5a00"], ["#e1f0fd", "#14568a"],
  ["#ece7fd", "#463093"], ["#fbe4f8", "#82226f"], ["#dcf4f4", "#14666a"], ["#ffe9d9", "#8a4210"],
];

const getColor = (name) => {
  if (!name) return colors[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

const Avatar = ({ src, alt, size = 40, style = {}, className = "" }) => {
  const [imgError, setImgError] = useState(false);
  const name = alt || "";
  const shouldShow = !src || imgError;
  const initials = getInitials(name);
  const [bgColor, textColor] = getColor(name);

  if (shouldShow) {
    return (
      <div
        className={className}
        style={{
          width: size,
          height: size,
          borderRadius: "30%",
          backgroundColor: bgColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: textColor,
          fontWeight: 600,
          fontSize: size * 0.4,
          flexShrink: 0,
          userSelect: "none",
          ...style,
        }}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      className={className}
      onError={() => setImgError(true)}
      style={{ width: size, height: size, borderRadius: "30%", objectFit: "cover", flexShrink: 0, ...style }}
      loading="lazy"
    />
  );
};

export default Avatar;
