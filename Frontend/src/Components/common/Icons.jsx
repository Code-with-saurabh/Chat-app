import React from "react";

const Icon = ({ size = 18, children }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const ChatIcon = (props) => (
  <Icon {...props}>
    <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 21l1.9-5.6A8.5 8.5 0 1 1 21 11.5Z" />
  </Icon>
);
export const LogoutIcon = (props) => (
  <Icon {...props}>
    <path d="M12 3v9M6.3 6.8a8 8 0 1 0 11.4 0" />
  </Icon>
);
export const SearchIcon = (props) => (
  <Icon {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icon>
);
export const BellIcon = (props) => (
  <Icon {...props}>
    <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2ZM10 21h4" />
  </Icon>
);
export const BackIcon = (props) => (
  <Icon {...props}>
    <path d="m15 18-6-6 6-6" />
  </Icon>
);
export const CloseIcon = (props) => (
  <Icon {...props}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icon>
);
export const PlusIcon = (props) => (
  <Icon {...props}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);
export const ImageIcon = (props) => (
  <Icon {...props}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="m5 18 5-5 4 4 2-2 3 3" />
  </Icon>
);
export const MoreIcon = (props) => (
  <Icon {...props}>
    <path d="M12 5h.01M12 12h.01M12 19h.01" strokeWidth="2.8" />
  </Icon>
);
export const UserIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1-4 4-6 8-6s7 2 8 6" />
  </Icon>
);
export const LockIcon = (props) => (
  <Icon {...props}>
    <rect x="5" y="10" width="14" height="10" rx="3" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </Icon>
);
export const MailIcon = (props) => (
  <Icon {...props}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="m4 7 8 6 8-6" />
  </Icon>
);
export const CameraIcon = (props) => (
  <Icon {...props}>
    <path d="M4 8h3l2-2h6l2 2h3v11H4z" />
    <circle cx="12" cy="13.5" r="3.2" />
  </Icon>
);
export const SendIcon = (props) => (
  <Icon {...props}>
    <path d="M4 12 20 4l-6 16-3-7-7-1Z" />
  </Icon>
);
export const SunIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" />
  </Icon>
);
export const MoonIcon = (props) => (
  <Icon {...props}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" />
  </Icon>
);
export const MonitorIcon = (props) => (
  <Icon {...props}>
    <rect x="3" y="4" width="18" height="13" rx="2" />
    <path d="M8 21h8M12 17v4" />
  </Icon>
);
export const DownloadIcon = (props) => (
  <Icon {...props}>
    <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
  </Icon>
);
export const FileIcon = (props) => (
  <Icon {...props}>
    <path d="M7 3h7l5 5v13H7zM14 3v5h5" />
  </Icon>
);
export const ClipIcon = (props) => (
  <Icon {...props}>
    <path d="m20 11-8 8a5 5 0 0 1-7-7l9-9a3.3 3.3 0 0 1 5 5l-9 9a1.7 1.7 0 0 1-2-2l8-8" />
  </Icon>
);
export const SmileIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 14c1 2 7 2 8 0M9 9h.01M15 9h.01" />
  </Icon>
);
export const PlayIcon = (props) => (
  <Icon {...props}>
    <path d="m8 5 11 7-11 7z" fill="currentColor" />
  </Icon>
);
export const NextIcon = (props) => (
  <Icon {...props}>
    <path d="m9 18 6-6-6-6" />
  </Icon>
);
export const TickIcon = ({ double = false }) => (
  <svg width="16" height="11" viewBox="0 0 16 11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m1 6 3 3 6-8" />
    {double && <path d="m8 8.500.500.500 6.500-8" />}
  </svg>
);

export const ArrowDownIcon = (props) => (
  <Icon {...props}>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </Icon>
);

export const BellOffIcon = (props) => (
  <Icon {...props}>
    <path d="M9.2 4.6A6 6 0 0 1 18 10v4M6 16v-5a6 6 0 0 1 .3-1.9M4 18h13M10 21h4M3 3l18 18" />
  </Icon>
);
export const ArchiveIcon = (props) => (
  <Icon {...props}>
    <rect x="3" y="4" width="18" height="4" rx="1.5" />
    <path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4" />
  </Icon>
);
export const UnarchiveIcon = (props) => (
  <Icon {...props}>
    <rect x="3" y="4" width="18" height="4" rx="1.5" />
    <path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M12 17v-5M9.5 14.5 12 12l2.5 2.5" />
  </Icon>
);
export const TrashIcon = (props) => (
  <Icon {...props}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
  </Icon>
);
export const PinIcon = (props) => (
  <Icon {...props}>
    <path d="m15 4 5 5-3 1-3 3 .5 4-1.5 1.5-4-4L4 20M9 9l-1-.5L7 7l4-3 4 4Z" />
  </Icon>
);
export const StarIcon = ({ filled = false, ...props }) => (
  <Icon {...props}>
    <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.500l6.100-.9L12 3Z" fill={filled ? "currentColor" : "none"} />
  </Icon>
);
export const ReplyIcon = (props) => (
  <Icon {...props}>
    <path d="M10 8V4l-7 7 7 7v-4c6 0 9 2 11 6-1-6-4-12-11-12Z" />
  </Icon>
);
export const ForwardIcon = (props) => (
  <Icon {...props}>
    <path d="M14 8V4l7 7-7 7v-4c-6 0-9 2-11 6 1-6 4-12 11-12Z" />
  </Icon>
);
export const CopyIcon = (props) => (
  <Icon {...props}>
    <rect x="8" y="8" width="12" height="12" rx="2.500" />
    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
  </Icon>
);
export const EditIcon = (props) => (
  <Icon {...props}>
    <path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16v4ZM13.500 6.500l4 4" />
  </Icon>
);
export const InfoIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </Icon>
);
export const ClockIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icon>
);
export const BlockIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="m5.600 5.600 12.800 12.800" />
  </Icon>
);
export const CheckIcon = (props) => (
  <Icon {...props}>
    <path d="m5 12.500 4.500 4.500L19 7.500" />
  </Icon>
);
export const UsersIcon = (props) => (
  <Icon {...props}>
    <circle cx="9" cy="8" r="3.500" />
    <path d="M2.500 20c.8-3.500 3.300-5.500 6.500-5.500s5.700 2 6.500 5.500M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.800c1.800.7 3 2.300 3.500 5.200" />
  </Icon>
);
export const LinkIcon = (props) => (
  <Icon {...props}>
    <path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1" />
  </Icon>
);
export const SettingsIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800" />
  </Icon>
);
export const ExitIcon = (props) => (
  <Icon {...props}>
    <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9" />
  </Icon>
);
export const ShieldIcon = (props) => (
  <Icon {...props}>
    <path d="M12 3 5 6v5c0 4.500 3 8 7 10 4-2 7-5.500 7-10V6l-7-3Z" />
  </Icon>
);
export const BroomIcon = (props) => (
  <Icon {...props}>
    <path d="m14 4 6 6M13 5l-7.500 7.500a2 2 0 0 0 0 2.800l3.200 3.200a2 2 0 0 0 2.800 0L19 11M4 20l3-3" />
  </Icon>
);
