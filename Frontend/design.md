# Frontend redesign plan

Source: `Design/design/_extract/*.png` (PDF originals in `Design/design/One`).

## Rule
Restyle what already exists. **No new features.** No change to API calls, socket events, Redux state or routes.

## 1. Theme tokens (`src/index.css`)
| Token | Value | Use |
|---|---|---|
| `--bg` | `#ededed` | app background, left rail |
| `--surface` | `#ffffff` | panels, bubbles, menus |
| `--soft` | `#f4f4f4` | hover, selected row, segmented bg |
| `--line` | `#e9e9e9` | borders, dashed row dividers |
| `--text` / `--muted` | `#161616` / `#8b8b8b` | |
| `--brand` / `--brand-strong` | `#00d933` / `#0a9d2f` | logo, online, unread |
| `--chat-bg` / `--bubble-out` | `#f3eee6` / `#dcf8c6` | conversation area, my messages |
| `--link` / `--danger` | `#1b7fd6` / `#e5484d` | |
| Radius | 8 / 12 / 16 / 999 | chip / card / panel / pill |
| Primary button | black glossy gradient pill | Login, Send, Save |
| Font | Inter, Helvetica Neue, Arial | no new package |

## 2. Shared components
- Buttons: `.btn-primary` (glossy black pill), `.btn-ghost` (white pill), `.icon-btn` (white circle).
- `.field`: label + pill input with leading icon; green ring on focus.
- `Avatar`: rounded square, pastel background, dark initial.
- `Icons.jsx`: inline SVG set.
- Popover (message menu, notifications, search results): white, 12px radius, soft shadow, dashed dividers.

## 3. Screens
| Screen | Design reference | Layout |
|---|---|---|
| Login / Signup | `Login.png` | centred column, green logo, pill inputs, black button |
| Home shell | `Chats _ All.png` | grey left rail + white rounded panel with "Chats" header |
| Chat list + search | `Chats _ All.png` | pill search, rows with dashed dividers, green unread |
| Conversation | `Chats _ All.png`, `Chat Bar.png` | beige wallpaper, white / green bubbles, time inside bubble, floating composer |
| Notifications | `Notifications _ Inbox.png` | white popover card |
| Update profile | `Settings _ Profile.png` | rail + panel, label-left form rows, Save in header |
| Skeletons | same as screens | neutral shimmer |

## 4. Order of work
1. Tokens and shared classes.
2. Avatar and icons.
3. Home shell and rail.
4. Chat list and search.
5. Chat header, messages, composer, popovers.
6. Login and Signup.
7. Update profile.
8. Skeletons.
9. Mobile (360px), tablet (768px), desktop check; `npm run build`.

## 5. In the design but NOT built (they would be new features)
Dashboard, Leads, Marketing, Staff, Treatments, global search palette, filters, sort, tabs
(Unread / Team / Pinned / Broadcast / Templates), labels, assignee, comments and reminders,
forgot password, Google login, remember me, show/hide password, 2FA, notification settings.

## 6. Added after the redesign
Typing indicator, online / offline status, message notifications, and image, video, audio and PDF sending.
The "no new features" rule above applied to the redesign step only.
