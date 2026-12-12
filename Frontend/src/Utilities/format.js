export const formatTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

export const dayLabel = (value) => {
  const date = new Date(value);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === new Date().toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
};

export const lastSeenLabel = (value) => {
  if (!value) return "offline";
  const day = dayLabel(value);
  if (day === "Today" || day === "Yesterday") {
    return `last seen ${day.toLowerCase()} at ${formatTime(value)}`;
  }
  return `last seen ${day}`;
};
