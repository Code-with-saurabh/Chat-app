export const SITE_NAME = "Chat Karo";
export const SITE_URL = "https://chat-karo-v1.netlify.app";
export const AUTHOR_NAME = "Saurabh Sharma";
export const AUTHOR_URL = "https://saurabhsharma.is-a.dev/";

export const DEFAULT_TITLE =
  "Chat Karo – Free Real-Time Chat App | Saurabh Sharma MERN Developer";

export const DEFAULT_DESCRIPTION =
  "Chat Karo is a free real-time chat app built by Saurabh Sharma (saurabhsharma.is-a.dev), Full Stack MERN Developer. Features 1-1 messaging, group chats, reactions, read receipts, typing indicators, emoji, media sharing, and secure JWT auth. Tech: React, Node.js, Express, MongoDB, Socket.IO, Redux. Sign up free.";

export const KEYWORDS = [
  "Chat Karo",
  "chat karo",
  "free chat app",
  "real-time chat",
  "MERN chat app",
  "Saurabh Sharma",
  "saurabh",
  "saurabhsharam",
  "saurabhsharma",
  "saurabhsharam.is-a.dev",
  "saurabhsharma.is-a.dev",
  "mern",
  "MERN stack",
  "React chat",
  "Node.js chat",
  "Express chat",
  "MongoDB chat",
  "Socket.IO chat",
  "Redux chat",
  "free messaging app",
  "online chat",
  "group chat",
  "1-1 chat",
  "JWT auth chat",
  "full stack developer India",
  "Full Stack MERN Developer",
  "SaaS platforms",
  "REST APIs",
  "Easy Skill Career Academy",
  "Rainbow Services",
].join(", ");

export const SEO_ROUTES = [
  {
    match: (path) => path === "/login",
    title: "Login — Free Real-Time Chat",
    description:
      "Login to Chat Karo — free real-time chat app by Saurabh Sharma (saurabhsharma.is-a.dev), Full Stack MERN Developer. Sign in for 1-1 chat, groups, reactions, and read receipts.",
  },
  {
    match: (path) => path === "/signup",
    title: "Sign Up — Free Real-Time Chat App",
    description:
      "Create a free Chat Karo account. Real-time MERN chat app by Saurabh Sharma (Full Stack Developer) — groups, reactions, read receipts, typing indicators. Sign up free.",
  },
  {
    match: (path) => path.startsWith("/join/"),
    title: "Join Group Chat",
    description:
      "Join a Chat Karo group chat. Free real-time MERN messaging app by Saurabh Sharma with reactions, replies, admin roles, and read receipts.",
  },
  {
    match: (path) => path === "/update-profile",
    title: "Update Profile",
    description:
      "Update your Chat Karo profile (avatar, bio, password). Free real-time chat app built by Saurabh Sharma, Full Stack MERN Developer.",
  },
  {
    match: (path) => path === "/" || path === "",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
];
