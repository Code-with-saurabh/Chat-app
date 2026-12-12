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

export const BrandIcon = (props) => (
  <Icon {...props}>
    <path d="M4 13c3 2 10 1 11-3 .7-3-3-4-5-2-3 3-1 8 4 8 4 0 6.5-3 6-7" strokeWidth="2.4" />
  </Icon>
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
export const ArrowUpIcon = (props) => (
  <Icon {...props}>
    <path d="M12 19V5M6 11l6-6 6 6" />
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
