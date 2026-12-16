const PREFERENCE_BY_TYPE = {
  message: "message",
  group_message: "group",
  mention: "group",
  invite: "invite",
  join_request: "invite",
  group_info: "invite",
  status: "status",
};

export const isSilenced = (notification, { preferences, chats }) => {
  if (preferences[PREFERENCE_BY_TYPE[notification.type]] === false) return true;
  // A mention gets through a muted chat.
  return notification.type !== "mention" && Boolean(chats[notification.conversationId]?.muted);
};

export const notificationTitle = (notification) => {
  const name = notification.sender?.Username || "Someone";
  if (notification.type === "group_message") return `${name} @ ${notification.title}`;
  if (notification.type === "mention") return `${name} mentioned you in ${notification.title}`;
  return name;
};
