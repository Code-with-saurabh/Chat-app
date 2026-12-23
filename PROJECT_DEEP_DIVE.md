# PROJECT_DEEP_DIVE.md — Chat Karo (Complete Technical Reference)

> **Purpose:** Teach you — the original developer — how your own application works, from the first line of code to the last.
> **Scope:** Documentation only. No source file, configuration file, dependency, or environment variable was modified while producing this document.

---

## Table of Contents

1. [Project Foundation & Directory Tree](#1-project-foundation--directory-tree)
2. [Complete Application Architecture](#2-complete-application-architecture)
3. [Frontend – Complete Deep Dive](#3-frontend--complete-deep-dive)
4. [Backend – Complete Deep Dive](#4-backend--complete-deep-dive)
5. [Database – Complete Data Flow](#5-database--complete-data-flow)
6. [Real-Time Communication – Socket.IO Deep Dive](#6-real-time-communication--socketio-deep-dive)
7. [Complete User Interaction Flows](#7-complete-user-interaction-flows)
8. [AI Integrations – Special Deep Dive](#8-ai-integrations--special-deep-dive)
9. [File Upload and Storage Architecture](#9-file-upload-and-storage-architecture)
10. [Authentication, Authorization and Security](#10-authentication-authorization-and-security)
11. [SEO – Dedicated Section](#11-seo--dedicated-section)
12. [Docker and Deployment – Dedicated Section](#12-docker-and-deployment--dedicated-section)
13. [Environment Variables and Configuration](#13-environment-variables-and-configuration)
14. [Package Dependencies and Libraries](#14-package-dependencies-and-libraries)
15. [Complete Import and Function Dependency Mapping](#15-complete-import-and-function-dependency-mapping)
16. [Error Handling and Application Lifecycle](#16-error-handling-and-application-lifecycle)
17. [Issues, Complexity and Code Understanding Notes](#17-issues-complexity-and-code-understanding-notes)
18. [Learning Roadmap – Understand My Own Project](#18-learning-roadmap--understand-my-own-project)
19. [Verification Log](#19-verification-log)

---

## 1. Project Foundation & Directory Tree

### 1.1 What this project is

**Chat Karo** is a real-time chat application: 1-1 messaging, group chats, media sharing, notifications, and chat settings. It is a **MERN** application:

| Layer | Technology | Where it lives |
|---|---|---|
| **M**ongoDB | MongoDB + Mongoose ODM | Atlas (prod) or `mongo:7` container (Docker) |
| **E**xpress.js | REST API + middleware pipeline | [Backend/app.js](Backend/app.js) |
| **R**eact.js | SPA frontend (Vite build) | [Frontend/src](Frontend/src) |
| **N**ode.js | HTTP + Socket.IO server | [Backend/server.js](Backend/server.js) |

Real-time layer: **Socket.IO** (server in [Backend/Sockets](Backend/Sockets), client in [Frontend/src/socket.js](Frontend/src/socket.js)).
State management: **Redux Toolkit** ([Frontend/src/store](Frontend/src/store)).
Auth: **JWT access + refresh tokens** with rotating, revocable sessions.

### 1.2 Complete directory tree (actual files)

Only files that exist in the repository are listed. `node_modules/`, `Frontend/dist/` build output, and image assets inside `Frontend/Design/` are collapsed.

```text
CHAT-APP/
│
├── README.md                     # Project overview, API tables, socket tables, setup guide
├── LICENSE                       # MIT
├── .gitignore
├── docker-compose.yml            # Production compose (frontend + backend + mongo)
├── docker-compose.dev.yml        # Dev compose (hot reload + mounted volumes)
│
├── Readme/                       # Screenshots + FUTURE_FEATURES.md (planned features, none started)
│
├── Backend/
│   ├── .env                      # Real secrets (never committed, git-ignored)
│   ├── .env.example              # Documented template
│   ├── .gitignore / .dockerignore
│   ├── package.json / package-lock.json
│   ├── Dockerfile                # multi-stage: base → dev → production
│   ├── app.js                    # Express app: middleware order + route mounting
│   ├── server.js                 # Process entry: HTTP server, Socket.IO, DB retry, shutdown
│   │
│   ├── config/
│   │   ├── env.js                # Loads .env, validates required vars, exports config
│   │   ├── origins.js            # CORS allow-list (built from FRONTEND_URL)
│   │   ├── limits.js             # Password/username/text/size/TTL constants
│   │   └── avatar.js             # Cloudinary avatar transform options
│   │
│   ├── models/                   # 7 Mongoose schemas
│   │   ├── userSchema.models.js
│   │   ├── conversationSchema.models.js
│   │   ├── messageSchema.models.js
│   │   ├── invitationSchema.models.js
│   │   ├── notificationSchema.model.js
│   │   ├── refreshTokenSchema.models.js
│   │   └── chatSettingSchema.models.js
│   │
│   ├── routes/                   # 5 Express routers
│   │   ├── users.js
│   │   ├── messages.js
│   │   ├── groups.js
│   │   ├── chats.js
│   │   └── refreshToken.routes.js
│   │
│   ├── Controller/               # 8 controllers
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── conversation.controller.js
│   │   ├── media.controller.js
│   │   ├── notification.controller.js
│   │   ├── chat.controller.js
│   │   ├── group.controller.js
│   │   └── refreshToken.controller.js
│   │
│   ├── Middleware/               # 6 middleware
│   │   ├── Auth.middleware.js
│   │   ├── Error.middleware.js
│   │   ├── FileSignature.middleware.js
│   │   ├── MediaUpload.middleware.js
│   │   ├── RateLimit.middleware.js
│   │   └── Security.middleware.js
│   │
│   ├── Sockets/                  # 7 Socket.IO modules
│   │   ├── index.js              # Handshake auth + connection wiring
│   │   ├── user.socket.js        # Presence, typing, disconnect/lastSeen
│   │   ├── message.socket.js     # All message mutation events
│   │   ├── deliver.js            # Shared delivery + notification fan-out
│   │   ├── receipts.js           # delivered / seen bookkeeping
│   │   ├── guard.js              # Per-socket rate limiter
│   │   └── expiry.js             # Disappearing-message sweeper
│   │
│   ├── Utilities/                # 14 shared helpers
│   │   ├── ApiError.js / ApiResponse.js / AsyncHandler.js
│   │   ├── chat.js               # Visibility filters, client shaping, media release
│   │   ├── membership.js         # "am I a member of this conversation?" checks
│   │   ├── blocks.js             # Block-state helpers
│   │   ├── validators.js         # Input assertions + regex escaping
│   │   ├── publicUser.js         # Public/account DTO mappers
│   │   ├── tokens.js / sessions.js  # JWT issue, hash, revoke
│   │   ├── storage.js            # Hybrid upload chain orchestrator
│   │   ├── Cloudinary.js         # Cloudinary fallback
│   │   └── DatabaseConnection.js
│   │
│   ├── storage/                  # S3-compatible object-storage sub-module
│   │   ├── config/storageClient.js
│   │   ├── middleware/storageUpload.js
│   │   ├── services/storageService.js
│   │   ├── routes/files.routes.js
│   │   └── utils/storageHelpers.js
│   │
│   ├── Scripts/
│   │   ├── seed.js               # Demo users/conversations/messages
│   │   └── seedExtras.js         # Demo media (PNG/WAV/PDF) + notifications
│   │
│   └── uploads/media/            # Local temp/fallback upload dir (created at boot)
│
└── Frontend/
    ├── .env / .env.example       # VITE_API_URL
    ├── package.json / package-lock.json
    ├── index.html                # Static SEO meta, OG/Twitter, JSON-LD hook, noscript
    ├── vite.config.js            # React plugin + JSON-LD inlining build plugin
    ├── eslint.config.js
    ├── nginx.conf                # Production static server (SPA fallback, gzip, security headers)
    ├── Dockerfile                # multi-stage: deps → dev | build → nginx:alpine
    ├── design.md                 # Frontend redesign plan (design tokens, no feature changes)
    │
    ├── public/
    │   ├── logo.svg / manifest.json
    │   ├── robots.txt / sitemap.xml / structured-data.json
    │   ├── _headers / _redirects   # Netlify-style headers + SPA redirect
    │   └── googlea90f3b917f62a761.html  # Search Console verification
    │
    └── src/
        ├── main.jsx              # ReactDOM root: theme init, JSON-LD inject, Redux + Router
        ├── App.jsx               # Routes + per-route SEO effect
        ├── index.css             # Design tokens (light + dark), global styles
        ├── socket.js             # Socket.IO client singleton (lazy auth token)
        │
        ├── constants/
        │   ├── api.js            # API_URL, SOCKET_URL, ENDPOINTS map
        │   └── limits.js         # Size/type/length limits mirrored from backend
        │
        ├── store/                # 8 Redux files (store + 7 slices)
        │   ├── store.js
        │   ├── userSlice.js      usersSlice.js      chatSlice.js
        │   ├── notificationSlice.js  groupsSlice.js
        │   └── settingsSlice.js  uiSlice.js
        │
        ├── hooks/                # 5 custom hooks
        │   ├── useRealtime.js    # THE realtime brain (socket listeners + bootstrap)
        │   ├── useOpenChat.js    # openChat / openGroup / openNotification + mark-read
        │   ├── useSendMessage.js # Optimistic text send over socket
        │   ├── useLogout.js
        │   └── useAttachments.js
        │
        ├── Utilities/            # 9 helpers
        │   ├── axios.js          # Axios instance + auto token refresh interceptor
        │   ├── session.js        # sessionStorage token/account access
        │   ├── media.js          # URL resolution, validation, preview text, download
        │   ├── format.js         # time / day / last-seen labels
        │   ├── linkify.js        # URL + @mention tokenizer
        │   ├── sound.js          # WebAudio message "pop"
        │   ├── desktopNotification.js
        │   ├── notificationRules.js  # Silence rules per preference/mute
        │   └── seo.js            # Runtime meta/canonical updater
        │
        ├── theme/theme.js        # light/dark/system persistence
        ├── seo/                  # config.js, injectStructuredData.js, structured-data.json
        │
        └── Components/
            ├── authantication/   # (folder name is misspelled in the repo)
            │   ├── AuthLayout.jsx / auth.css
            │   ├── Login/Login.jsx
            │   ├── Singin/Singin.jsx              # ← this is the SIGNUP page
            │   ├── ProtectedRoute/ProtectedRoute.jsx
            │   └── UpdateProfile/UpdateProfile.jsx + PasswordFields.jsx + css
            │
            ├── Pages/
            │   ├── Home.jsx / Home.css            # App shell (lazy Sidebar + Chat)
            │   └── Home_Components/               # 16 files: Navbar, Sidebar, Chats,
            │                                      # Search, Chat, ChatHeader, Messages,
            │                                      # Message, MessageMedia, input, PinnedBar,
            │                                      # ConversationSearch, EmojiPicker (+ CSS)
            │
            ├── Chat_Features/    # Modal-driven chat features
            │   ├── ModalHost.jsx # Modal registry (reads ui.modal from Redux)
            │   ├── ChatMenu.jsx / ChatActionsMenu.jsx
            │   ├── ForwardModal.jsx  StarredModal.jsx  ProfileModal.jsx
            │   ├── SettingsModal.jsx ChatOptionsModal.jsx (Wallpaper + Disappearing)
            │   └── wallpapers.js
            │
            ├── Groups/           # CreateGroupModal, GroupInfoModal, InvitationsModal,
            │                     # JoinGroup (route page), UserPicker
            ├── Media/            # MediaPreview, MediaViewer, PdfFrame (+ css)
            ├── Notifications/    # NotificationBell, NotificationToast (+ css)
            ├── Skeleton/         # Skeleton, SidebarSkeleton, ChatSkeleton, HomeSkeleton
            └── common/           # Avatar, Modal, ContextMenu, ConfirmDialog,
                                  # ThemeSwitcher, Logo, Icons (44 SVG icons), css
```

**Counts:** 59 backend source `.js` files, 80 frontend `src/**/*.js(x)` files (116 frontend source files including CSS/HTML/JSON/config), 44 HTTP endpoints, 29 socket events.

---

## 2. Complete Application Architecture

### 2.1 High-level view

```mermaid
flowchart TD
    U[User in browser] -->|HTTPS| FE[React SPA served by Nginx<br/>Frontend/dist]
    U -->|REST: /api/* via Axios| BE[Express app<br/>Backend/app.js]
    U -->|WebSocket| IO[Socket.IO server<br/>Backend/server.js]

    subgraph FE_LAYER [Frontend - React 19 + Vite]
        FE1[Components] --> FE2[Redux store]
        FE2 --> FE3[axios.js interceptor]
        FE1 --> FE4[socket.js client]
        FE3 -->|Bearer access token| BE
        FE4 -->|handshake auth.token| IO
    end

    subgraph BE_LAYER [Backend - Express + Socket.IO]
        MW[Middleware<br/>security → cors → json → sanitize → static → rate limit] --> RT[Routers]
        RT --> CTRL[Controllers]
        CTRL --> UTIL[Utilities]
        IO --> SKT[Sockets modules]
        SKT --> UTIL
        CTRL --> SKT
    end

    BE_LAYER --> DB[(MongoDB)]
    CTRL --> ST[(Hybrid storage chain:<br/>DBByte S3 → Cloudinary → local disk)]
    SKT --> ST
    IO -.->|receiveMessage / notifications etc.| FE4
    DB -.->|change data| SKT
```

### 2.2 The two communication channels

The frontend talks to the backend through **two distinct pipes**:

1. **REST (HTTP)** — request/response for anything that needs a *guaranteed* answer: login, loading lists, uploading files, changing settings. Handled by [Frontend/src/Utilities/axios.js](Frontend/src/Utilities/axios.js) with automatic token refresh.
2. **Socket.IO (WebSocket)** — fire-and-forget / acknowledged events for anything *live*: sending messages, typing, presence, receipts, and every server-push update. Handled by the singleton [Frontend/src/socket.js](Frontend/src/socket.js) and wired up in [Frontend/src/hooks/useRealtime.js](Frontend/src/hooks/useRealtime.js).

Both channels authenticate with the **same JWT access token**; REST puts it in an `Authorization: Bearer` header, Socket.IO sends it in `socket.handshake.auth.token`.

### 2.3 Backend middleware order (exact, from [Backend/app.js](Backend/app.js))

```mermaid
flowchart LR
    A[request] --> B[securityHeaders]
    B --> C[cors]
    C --> D[express.json 1mb]
    D --> E[sanitizeInput<br/>strips $ and . keys]
    E --> F[static /uploads/media]
    F --> G[files.routes /uploads/files]
    G --> H[GET / and GET /api/health]
    H --> I[apiLimiter 300/min]
    I --> J[refreshToken.routes /api]
    J --> K[/api/users]
    K --> L[/api/messages]
    L --> M[/api/groups]
    M --> N[/api/chats]
    N --> O[errorMiddleware]
```

Order matters: security headers and CORS run before anything else; rate limiting wraps *all* `/api` routes; the error middleware is registered **last** so it can catch anything thrown by async handlers.

### 2.4 Startup sequence (actual code in [Backend/server.js](Backend/server.js))

1. `require("./config/env")` — loads `.env`, **throws immediately** if `MONGO_URI`, `JWT_SECRET`, or `JWT_REFRESH_SECRET` is missing.
2. `http.createServer(app)` — Node's raw HTTP server wraps the Express app (needed so Socket.IO can attach).
3. `new Server(server, { cors })` — Socket.IO created with the same allowed origins.
4. `require("./Sockets")(io)` — registers the socket auth middleware and connection handlers.
5. `startExpirySweeper(io)` — starts a 10-second interval that deletes expired disappearing messages.
6. `app.set("io", io)` — makes the Socket.IO instance reachable from Express controllers via `req.app.get("io")`.
7. `waitForDatabase()` — up to **10 attempts**, 3 seconds apart, calling `mongoose.connect`.
8. `server.listen(port, host)` — only after the DB connects.
9. `keepAlive()` — optional self-ping to `/api/health` (disabled unless `KEEP_ALIVE_INTERVAL_MS > 0`).
10. `SIGINT`/`SIGTERM` handlers — close Socket.IO, close HTTP server, close Mongoose, exit (forced exit after 10s).

---

## 3. Frontend – Complete Deep Dive

### 3.1 Entry sequence

**File: [Frontend/index.html](Frontend/index.html)**
Static `<head>` carries the entire default SEO stack (title, description, keywords, robots, canonical, OG, Twitter, `rel=me` author links, and a JSON-LD `<script src="/structured-data.json">`). `<body>` has `<div id="root">`, a rich `<noscript>` fallback, and the module entry `./src/main.jsx`.

**File: [Frontend/src/main.jsx](Frontend/src/main.jsx)** — runs before React renders:

1. `initTheme()` — reads `localStorage.theme`, sets `document.documentElement.dataset.theme` to `light`/`dark`, and subscribes to `prefers-color-scheme` changes ([Frontend/src/theme/theme.js](Frontend/src/theme/theme.js)).
2. `injectStructuredData()` — injects JSON-LD **only if** no `script[type="application/ld+json"]` already exists (the Vite plugin inlines it during build; see [Frontend/src/seo/injectStructuredData.js](Frontend/src/seo/injectStructuredData.js)).
3. Renders `<Provider store>` → `<BrowserRouter>` → `<App/>` inside `React.StrictMode`.

**File: [Frontend/src/App.jsx](Frontend/src/App.jsx)**

- Declares routes:
  - `/` → `Home` (**lazy-loaded**, fallback `HomeSkeleton`)
  - `/join/:code` → `JoinGroup`
  - `/update-profile` → `UpdateProfile`
  - `/login` → `Login`, `/signup` → `Signup` (`Singin.jsx`)
  - `*` → redirect to `/`
  - `/`, `/join/:code`, `/update-profile` are wrapped in `<ProtectedRoute/>`.
- Has one `useEffect` keyed on `location.pathname` that calls `applySeo()` with the matching entry from `SEO_ROUTES` ([Frontend/src/seo/config.js](Frontend/src/seo/config.js)) — so every route gets a unique title/description/canonical at runtime.

### 3.2 Session model

Tokens and the account summary live in **`sessionStorage`** (cleared when the tab closes), managed by [Frontend/src/Utilities/session.js](Frontend/src/Utilities/session.js):

| Key | Contents |
|---|---|
| `accessToken` | JWT (15 min TTL) |
| `refreshToken` | JWT (30 days TTL) |
| `id`, `Username`, `profileImage` | Mirror of the account for instant UI render |

`userSlice` seeds its initial state from `readAccount()` so the username/avatar are available before any API call.

### 3.3 Routing guard: ProtectedRoute

**File: [Frontend/src/Components/authantication/ProtectedRoute/ProtectedRoute.jsx](Frontend/src/Components/authantication/ProtectedRoute/ProtectedRoute.jsx)**

`isSignedIn()` = (access token exists **and** is not past `exp`) **OR** (refresh token exists and is not past `exp`) — decoded client-side by `isTokenExpired()`.

- Not signed in → `clearSession()`, stash the target path in `sessionStorage.afterLogin` if it was an invite link (`/join/...`), redirect to `/login`.
- Signed in → render the internal `Session` component which does three critical things:
  1. **`useRealtime()`** — the single place where the socket connects and all global data is bootstrapped.
  2. Renders `<Outlet/>` (the actual page).
  3. Mounts `<NotificationToast/>` and `<ModalHost/>` — global overlays that must exist on every authenticated page.

> **Key insight:** the socket connection lifetime == the authenticated session lifetime. Logging out unmounts `Session`, which runs `useRealtime`'s cleanup (`socket.disconnect()`).

### 3.4 Redux store

**File: [Frontend/src/store/store.js](Frontend/src/store/store.js)** — seven slices, no thunks (all async work lives in hooks/components):

| Slice | File | State shape | Responsibility |
|---|---|---|---|
| `user` | [userSlice.js](Frontend/src/store/userSlice.js) | `{id, username, profileImage}` | Who am I |
| `users` | [usersSlice.js](Frontend/src/store/usersSlice.js) | `{list, loaded, typingIds}` | All other users + presence + 1-1 typing |
| `chat` | [chatSlice.js](Frontend/src/store/chatSlice.js) | `{activeChat, messages, loadingMessages, highlightId, notice, replyingTo}` | The open conversation |
| `notification` | [notificationSlice.js](Frontend/src/store/notificationSlice.js) | `{items, unread{convId:count}, toast}` | Bell list, unread badges, toast |
| `groups` | [groupsSlice.js](Frontend/src/store/groupsSlice.js) | `{list, loaded, invitations, typing{convId:[ids]}}` | Groups + invitations + group typing |
| `settings` | [settingsSlice.js](Frontend/src/store/settingsSlice.js) | `{chats{convId:setting}, preferences, status, blocked}` | Per-chat settings, prefs, block list |
| `ui` | [uiSlice.js](Frontend/src/store/uiSlice.js) | `{modal: {name, ...props}}` | Which modal is open |

`chatSlice` deserves special attention — its reducers implement the **optimistic message protocol**:

- `openingChat` / `openingGroup` — reset state, set `loadingMessages: true`.
- `conversationReady` — fills in the real `conversationId` once the REST call returns.
- `addMessage` — appends only if the message belongs to the active chat and isn't already present.
- `confirmMessage({tempId, message})` — swaps the optimistic temp message for the server's copy (or removes the temp if the real one already arrived via broadcast).
- `failMessage(tempId)` — marks `status: "failed"` so the bubble shows "Retry".
- `messagesDelivered` / `messagesSeen` — append user ids onto each message for tick rendering.

### 3.5 Component architecture (who renders what)

```mermaid
flowchart TD
    MAIN[main.jsx<br/>Provider + BrowserRouter] --> APP[App.jsx<br/>Routes + applySeo]
    APP --> PR[ProtectedRoute]
    APP --> LOGIN[Login.jsx]
    APP --> SIGNUP[Singin.jsx = Signup]
    APP --> JOIN[JoinGroup.jsx]
    APP --> UP[UpdateProfile.jsx]

    PR --> SESSION[Session: useRealtime + Toast + ModalHost]
    SESSION --> HOME[Home.jsx]
    SESSION --> TOAST[NotificationToast]
    SESSION --> MH[ModalHost]

    HOME --> NAV[Navbar]
    HOME --> SB[Sidebar - lazy]
    HOME --> CH[Chat - lazy]
    HOME --> BELL[NotificationBell]

    SB --> SEA[Search]
    SB --> CHL[Chats rows - virtualized]
    CHL --> CAM[ChatActionsMenu]

    CH --> CHD[ChatHeader]
    CH --> CS[ConversationSearch]
    CH --> PIN[PinnedBar]
    CH --> MSGS[Messages - virtualized]
    MSGS --> MSG[Message row]
    MSG --> MM[MessageMedia]
    CH --> INP[input.jsx composer]
    CH --> MP[MediaPreview]
    CH --> MV[MediaViewer]

    MH --> CG[CreateGroupModal]
    MH --> GI[GroupInfoModal]
    MH --> INV[InvitationsModal]
    MH --> FW[ForwardModal]
    MH --> ST[StarredModal]
    MH --> PRF[ProfileModal]
    MH --> SET[SettingsModal]
    MH --> WP[WallpaperModal / DisappearingModal]
```

### 3.6 Component documentation

#### Component: `Home`
**File:** [Frontend/src/Components/Pages/Home.jsx](Frontend/src/Components/Pages/Home.jsx)

- **Purpose:** The application shell once logged in.
- **State (Redux reads):** `groups.invitations.received.length` (pending invite badge), `chat.activeChat` (decides the `chat-open` layout class for mobile).
- **Renders:** `Navbar`, a panel header with buttons that dispatch `openModal({name})` for `starred`, `createGroup`, `invitations`, `settings`, plus `<NotificationBell/>`, then lazy `Sidebar` and `Lazy Chat` inside `Suspense` with skeleton fallbacks.
- **Communication:** Only Redux dispatches — no direct API calls.

#### Component: `Sidebar`
**File:** [Frontend/src/Components/Pages/Home_Components/Sidebar.jsx](Frontend/src/Components/Pages/Home_Components/Sidebar.jsx)

- **Purpose:** Merges the users list and groups list into one scrollable, virtualized conversation list.
- **Logic:** `toItems(users, groups)` normalizes both into `{key, isGroup, conversationId, title, image, lastMessage, ...}` and sorts by most-recent activity (falling back to `createdAt`, then alphabetical). Two tabs (`chats` = people only, `groups` = groups only — they never mix) and an "Archived" toggle that filters on `settings.chats[id].archived`.
- **Virtualization:** `useVirtualizer` from `@tanstack/react-virtual` with 64px estimate and 5 overscan — only visible rows mount a `<Chats>` child.
- **Exports:** `React.memo(Sidebar)`.

#### Component: `Chats` (a single conversation row)
**File:** [Frontend/src/Components/Pages/Home_Components/Chats.jsx](Frontend/src/Components/Pages/Home_Components/Chats.jsx)

- **Purpose:** One row in the sidebar: avatar, name, last message preview, time, typing text, mute icon, unread badge.
- **Interactions:**
  - **Click** → `openGroup(conversationId)` or `openChat(id)` (from [useOpenChat](Frontend/src/hooks/useOpenChat.js)).
  - **Right-click** or **500ms long-press (touch)** → opens `ChatActionsMenu` anchored at the pointer.
  - **Click on avatar** → `openModal({name:"profile" | "groupInfo"})`.
- **State:** local `menu` position; Redux reads for `isActive`, `isTyping`, `unreadCount`, `muted`.
- **`React.memo`** — re-renders only when its `item` prop changes.

#### Component: `Chat` / `Conversation`
**File:** [Frontend/src/Components/Pages/Home_Components/Chat.jsx](Frontend/src/Components/Pages/Home_Components/Chat.jsx)

- **Purpose:** The right pane. If `chat.activeChat` is null it renders the empty-state logo; otherwise it renders a `Conversation` keyed by `userId || conversationId` (so switching chats fully remounts the pane).
- **Responsibilities:** wallpaper resolution (named CSS class `wp-mint` etc. vs. an uploaded image URL), drag-and-drop file ingest, blocked-contact bar with Unblock button, wiring `ChatHeader`, `ConversationSearch`, `PinnedBar`, `Messages`, typing bubble, `Input`, `MediaPreview`, `MediaViewer`.
- **Key selector:** `isBlocked = settings.blocked.includes(activeChat.userId)` → hides `Input` and shows the unblock bar.

#### Component: `Messages`
**File:** [Frontend/src/Components/Pages/Home_Components/Messages.jsx](Frontend/src/Components/Pages/Home_Components/Messages.jsx)

- **Purpose:** Virtualized message list with day separators and auto-scroll.
- **Effects:**
  1. On `lastId`/`loadingMessages` change → scroll to bottom (unless a `highlightId` jump is pending).
  2. On `highlightId` change → `scrollToIndex(index, align:center)`, retry once after 120ms, clear the highlight after 2.2s.
- **Scroll-down FAB** appears when >300px from the bottom.
- **Name resolution:** `nameOf(userId)` checks "You", then group members, then the global users list, else "Former member".

#### Component: `Message` (single bubble)
**File:** [Frontend/src/Components/Pages/Home_Components/Message.jsx](Frontend/src/Components/Pages/Home_Components/Message.jsx)

- **Purpose:** Renders one message with every affordance: reply quote, forwarded tag, media, rich text (mentions/links via `tokenizeText`), read-more truncation at 700 chars, star/pin/edited badges, delivery ticks, reaction bar, and the context menu.
- **Functions:**
  - `request(event, payload)` — `socket.timeout(10000).emit(...)` with an ack; on error dispatches `setNotice`.
  - `saveEdit()` / `handleEditKey()` — inline edit → `editMessage`.
  - `retry()` — `removeMessage(tempId)` then re-send through `useSendMessage`.
  - `react(emoji)` → `reactMessage`; `remove(scope)` → `deleteMessage` with `"me"`/`"everyone"`; `reply()` → `setReplyingTo`.
  - `deliveryState(message, recipients)` → `"Read"` if `seenBy.length >= recipients`, else `"Delivered"` if `deliveredTo.length >= recipients`, else `"Sent"`.
- **Menu:** `ContextMenu` with header emoji row (6 quick reactions) and items Reply / Copy / Forward / Pin / Star / Edit / Delete (Edit hidden for non-owners or media; Delete opens a `Modal` offering "for everyone" (owner only) vs "for me").

#### Component: `input` (composer)
**File:** [Frontend/src/Components/Pages/Home_Components/input.jsx](Frontend/src/Components/Pages/Home_Components/input.jsx)

- **Responsibilities:** auto-growing textarea (max 130px), character counter when ≤1000 remaining, emoji picker, two file pickers (images/videos; all accepted media), paste-to-attach, reply bar, @mention autocomplete over group members, and typing announcements.
- **Typing protocol:** every keystroke emits `typing` with `{receiverId}` or `{conversationId}`, then a 2s timer emits `stopTyping`. On unmount it force-emits `stopTyping`.
- **Send:** `Enter` (without Shift, and not during IME composition) → `useSendMessage` → optimistic bubble → clear text/reply/emoji.

#### Component: `ModalHost`
**File:** [Frontend/src/Components/Chat_Features/ModalHost.jsx](Frontend/src/Components/Chat_Features/ModalHost.jsx)

A **registry pattern**: reads `state.ui.modal`, looks up `MODALS[name]`, and spreads the remaining props into that component. Adding a modal = add one entry to the `MODALS` map + dispatch `openModal({name, ...})` from anywhere. Mounted once inside `Session`.

#### Component: `useRealtime` (the realtime brain — technically a hook)
**File:** [Frontend/src/hooks/useRealtime.js](Frontend/src/hooks/useRealtime.js)

Runs **once** per authenticated session (`useEffect` deps `[dispatch, store]`):

1. Defines `load()` helper and five bootstrap loaders: `loadUsers` (`/users/allUsers`), `loadGroups` (`/groups`), `loadInvitations` (`/groups/invitations`), `loadAllSettings` (`/chats/settings`), `loadAllNotifications` (`/messages/notifications`).
2. `loadEverything()` runs all five immediately.
3. Registers ~20 `socket.on(...)` handlers (full table in [§6](#6-real-time-communication--socketio-deep-dive)).
4. `refreshLists()` — debounced 300ms re-fetch of users + groups after any message activity (keeps sidebar previews/unread fresh).
5. `reconnect()` — if the server dropped the socket (`io server disconnect`) or auth failed, poll `GET /users/me` every 2s until the session is valid, then `socket.connect()`.
6. `isReading(conversationId)` — true only when that chat is open **and** URL is `/` **and** the tab is visible **and** the window has focus; used to auto-mark notifications read.
7. `newNotification` handler — decides silence via `isSilenced`, plays sound, shows a desktop notification, and auto-opens/reads if the user is already looking at that chat.
8. `updateTitle` via `store.subscribe` — sets `document.title` to `(N) Chat Karo` when unread > 0.
9. Requests browser notification permission on mount.
10. Cleanup: `socket.off` every handler, remove DOM listeners, unsubscribe, clear timers, `socket.disconnect()`, reset title.

---

## 4. Backend – Complete Deep Dive

### 4.1 Entry points

| File | Role |
|---|---|
| [Backend/server.js](Backend/server.js) | Process entry (`npm start` → `node server.js`). Creates HTTP server + Socket.IO, DB retry loop, keep-alive, graceful shutdown. |
| [Backend/app.js](Backend/app.js) | Express app: middleware order, static mounts, health check, router mounting, error middleware. Exports `{ app }` so `server.js` (and tests) can reuse it. |

### 4.2 Configuration layer

| File | Exports | Notes |
|---|---|---|
| [config/env.js](Backend/config/env.js) | `config` object | Calls `dotenv.config()`, coerces numbers, **throws at require-time** listing missing required vars: `mongoUri`, `jwt.secret`, `jwt.refreshSecret`. |
| [config/origins.js](Backend/config/origins.js) | `allowedOrigins`, `corsOptions` | Always allows `http://localhost:5173`; adds every comma-separated URL from `FRONTEND_URL`/`CLIENT_URL` (trailing slash stripped). `credentials: true`; requests with no `Origin` are allowed. |
| [config/limits.js](Backend/config/limits.js) | constants | `MAX_TEXT_LENGTH 65536`, `MAX_MEDIA_BYTES 25MB`, `MAX_AVATAR_BYTES 5MB`, password 6–72, `USERNAME_PATTERN`, `EMAIL_PATTERN`, `REFRESH_TOKEN_DAYS 30`, `ACCESS_TOKEN_TTL "15m"`. |
| [config/avatar.js](Backend/config/avatar.js) | `AVATAR_OPTIONS` | Cloudinary transformation `{width:500, height:500, crop:"limit"}`. |

### 4.3 Middleware (6 files)

#### `Auth.middleware.js` → `verifyJWT`
[Backend/Middleware/Auth.middleware.js](Backend/Middleware/Auth.middleware.js)
Requires `Authorization: Bearer <token>` → `jwt.verify` with `config.jwt.secret` → `User.findById(decoded.id).select("-Password")` → rejects if `isRevoked(decoded, user)` (session-revocation check, see [§10](#10-authentication-authorization-and-security)) → sets `req.user` → `next()`. Any failure throws `ApiError(401, ...)` which the error middleware converts to JSON.

#### `Error.middleware.js`
[Backend/Middleware/Error.middleware.js](Backend/Middleware/Error.middleware.js)
`resolveError(err)` maps: `ApiError` → its status/message; `MulterError` → 400 ("File is too large" for `LIMIT_FILE_SIZE`); Mongoose `CastError`/`ValidationError` → 400; duplicate key `code 11000` → 409; body-parser `entity.too.large` → 413 / `entity.parse.failed` → 400; anything else → 500 (and `console.error`s it). Responds `{ success: false, message }`.

#### `FileSignature.middleware.js` → `verifyFileSignature`
[Backend/Middleware/FileSignature.middleware.js](Backend/Middleware/FileSignature.middleware.js)
Reads the **first 12 bytes** of the uploaded file and checks magic bytes against a `SIGNATURES` map covering 16 MIME types (JPEG/PNG/GIF/WebP, MP4/QuickTime/WebM, MP3/AAC/WAV/OGG, PDF). On mismatch it deletes the temp file and throws `ApiError(400, "File content does not match its type")`. This prevents a user from uploading an `.exe` renamed to `.jpg`.

#### `MediaUpload.middleware.js`
[Backend/Middleware/MediaUpload.middleware.js](Backend/Middleware/MediaUpload.middleware.js)
- Creates `Backend/uploads/media/` at require time.
- `MEDIA_TYPES` maps 16 MIME types → `[kind, extension]` where kind ∈ `image|video|audio|file`.
- `multer.diskStorage` writes files as `<crypto.randomUUID()><ext>` (server-generated names only).
- `createUpload(isAllowed, message, fileSize)` builds a multer instance with a `fileFilter` (rejects unknown MIME types) and `limits: {fileSize, files: 1}`.
- Exports `mediaUpload` (all media, 25MB), `avatarUpload` (images only, 5MB), `getMessageType(mimetype)`, `MEDIA_DIR`.

#### `RateLimit.middleware.js`
[Backend/Middleware/RateLimit.middleware.js](Backend/Middleware/RateLimit.middleware.js)

| Limiter | Window | Max | Applied to |
|---|---|---|---|
| `apiLimiter` | 60s | 300 | All `/api` (registered in `app.js`) |
| `authLimiter` | 15min | 20 | `/register`, `/login` |
| `refreshLimiter` | 15min | 40 | `/refresh-token` |
| `searchLimiter` | 60s | 60 | `/users/search`, `/messages/search/:id` |
| `uploadLimiter` | 60s | 30 | All upload endpoints |

All use `standardHeaders: true` (draft-8 `RateLimit-*` headers), `legacyHeaders: false`, and respond `{success:false, message}`.

#### `Security.middleware.js`
[Backend/Middleware/Security.middleware.js](Backend/Middleware/Security.middleware.js)
- `securityHeaders`: sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`; adds HSTS when `NODE_ENV=production`; for non-`/uploads/` paths also `X-Frame-Options: DENY` and `Cache-Control: no-store`.
- `sanitizeInput`: recursively deletes any object key starting with `$` or containing `.` from `req.body` and `req.query` — a direct **NoSQL injection** defense (blocks `{"username": {"$gt": ""}}` style payloads).

### 4.4 Controllers

#### `auth.controller.js` — `register`, `login`
[Backend/Controller/auth.controller.js](Backend/Controller/auth.controller.js)

- **`register`**: trim username/email (email lowercased) → `assertUsername/assertEmail/assertPassword` → duplicate check (`$or` on Username/Email) → **inside try/catch so a validation failure deletes the uploaded temp avatar** → `User.create` (the schema `pre('save')` hook bcrypt-hashes the password) → optional `storeFile(req.file, AVATAR_OPTIONS)` → `io.emit("userJoined", toPublicUser(...))` so every connected client learns about the new user → `201 { statusCode, data: toAccount(user), message }`.
- **`login`**: find by `Username` only → `user.comparePassword(password)` (bcrypt sync compare) → `issueTokens(user)` (creates a hashed refresh-token record) → `200 { ...toAccount(user), accessToken, refreshToken }`.

#### `refreshToken.controller.js` — `refreshAccessToken`, `logout`, `logoutAll`
[Backend/Controller/refreshToken.controller.js](Backend/Controller/refreshToken.controller.js)
Refresh: require body token → look up `RefreshToken` by `sha256(token)` hash → `jwt.verify` with refresh secret → load user → `isRevoked` check → return a **new access token only** (refresh tokens are not rotated on refresh; the same refresh token stays valid until logout/expiry).
`logout`: deletes the matching refresh-token record for `req.user`.
`logoutAll`: `revokeSessions(io, user)` → sets `sessionsValidAfter = now`, deletes **all** refresh tokens for the user, and `io.in(userId).disconnectSockets(true)` (kills their live sockets).

#### `user.controller.js`
[Backend/Controller/user.controller.js](Backend/Controller/user.controller.js)

- `getMe` — returns `toAccount(req.user)`.
- `searchUsers` — regex search on `Username` (escaped, case-insensitive, max 30 chars input), excludes self, `.limit(5)`, selects `Username ProfileImage lastSeen status`, maps through `toPublicUser(io, user)` (which computes live `isOnline` from socket rooms).
- `getAllUsers` — **the sidebar data source.** In parallel: all other users + all my non-group conversations; builds a preview map using `latestVisible(convId, userId)` (the newest message I can still see); attaches `conversationId` and `lastMessage` per user; sorts by last-message time then username.
- `updateProfile` — `validateProfileChange` (only re-validates username/email if changed; verifies `currentPassword` if a new password is supplied; duplicate check excluding self) → applies changes → `storeFile` for new avatar or `removePhoto === "true"` → `user.save()` (password hook re-hashes) → `removeStoredFile(previousImage)` if replaced → **if the password changed:** `revokeSessions` + fresh `issueTokens` (forces re-login elsewhere) → `io.emit("userUpdated", ...)` → returns `{ ...toAccount, ...tokens }`.
- `blockUser`/`unblockUser` — built from one `changeBlock(block)` factory: validates ObjectId + not-self + exists → `$addToSet`/`$pull` on `blockedUsers` → emits `blockedChanged {blocked}` **only to that user's room** → returns the new block list.

#### `conversation.controller.js`
[Backend/Controller/conversation.controller.js](Backend/Controller/conversation.controller.js)

- `createOrGetConversation` — body `receiverId`; validates ObjectId, not self, user exists; finds an existing 1-1 conversation with `members: {$all: [a,b]}, isGroup:false` else creates one. Returns `200 "Conversation exists"` or `201 "Conversation created"`.
- `getMessagesByConversation` — `requireMemberConversation` (403 if not a member) → `getClearedAt` (my per-chat `clearedAt`) → `Message.find(visibleFilter(...))` sorted ascending → `.populate(REPLY_FIELDS)` → maps each through `toClientMessage(message, myId)` which converts `starredBy` into a boolean `isStarred` and **strips `deletedFor`** (so I never see who else deleted a message for themselves).
- `searchMessages` — same visibility filter + `text` regex (escaped, case-insensitive, query ≤100 chars) + `isDeleted:false`, newest first, `.limit(50)`.

#### `media.controller.js` — `sendMediaMessage`
[Backend/Controller/media.controller.js](Backend/Controller/media.controller.js)
`POST /api/messages/media/:conversationId` → requires `req.file` → membership + caption length checks (**deleting the temp file on failure**) → resolves optional `replyTo` → builds a `Message` with `media: await storeFile(req.file)`, `messageType: getMessageType(mimetype)`, `fileName: originalname.slice(0,200)`, `expiresAt: expiryFor(conversation)` → `deliverMessage(...)` (the shared socket delivery function) → `201`.

#### `notification.controller.js`
[Backend/Controller/notification.controller.js](Backend/Controller/notification.controller.js)

- `getNotifications` — my 50 newest notifications (populated `sender`, `messageId`) **plus** a separate list of unread `conversationId`s used to rebuild the per-chat badge map.
- `markNotificationsRead` — marks read for `{recipient: me, isRead:false}` optionally scoped to `req.body.conversationId`, or to `conversationId: null` when `body.system === true`; then, if the conversation exists and I'm a member, calls `markSeen(io, conversation, me)` so **reading notifications also marks messages seen**.

#### `chat.controller.js` — settings, wallpapers, starred, prefs, status
[Backend/Controller/chat.controller.js](Backend/Controller/chat.controller.js)

- Helper `saveSetting(req, conversationId, changes)` — upserts a `chatSetting` doc, deletes a replaced wallpaper file, and emits `chatSettingsChanged` **to my own room only** (settings are per-user).
- `getSettings` — returns `{ chats: {convId: {archived, muted, wallpaper}}, preferences, status, blocked }` — the entire settings slice in one call.
- `updateSetting` — membership check, then only accepts `archived`/`muted` booleans and whitelisted `wallpaper` names from `WALLPAPERS = ["", "mint", "sky", "peach", "lavender", "night", "plain"]`.
- `uploadWallpaper` — stores the image (with avatar transform) and saves it as the wallpaper value.
- `clearChat` — sets `clearedAt: now` (messages older than this become invisible to me only), pulls my id from every message's `starredBy`, deletes my notifications for that chat.
- `setDisappearing` — `seconds` must be in `TIMERS = [0,30,300,3600,86400,604800]`; for groups requires `canEditGroup`; saves on the conversation and emits `disappearingChanged` to all members.
- `getStarred` — builds a `$or` of visibility filters across all my conversations (optionally narrowed by `?conversationId=`) and returns up to 100 messages where `starredBy` includes me.
- `updatePreferences` — whitelisted boolean keys `PREFS = [message, group, invite, status, sound, desktop]` written as `notificationPrefs.<key>`.
- `updateStatus` — trims to 140 chars, `io.emit("userUpdated", ...)` globally, and if the status actually changed: deletes old `type:"status"` notifications and pushes a fresh status notification to **every contact** (everyone sharing a conversation with me).

#### `group.controller.js` — the largest controller (421 lines)
[Backend/Controller/group.controller.js](Backend/Controller/group.controller.js)

Local helpers:

| Helper | Purpose |
|---|---|
| `groupsChanged(io, userIds, groupId)` | Emit `groupsChanged {groupId}` to those rooms (clients re-fetch the list) |
| `invitationsChanged(io, userIds)` | Emit `invitationsChanged` (clients re-fetch invitations) |
| `requireGroup(groupId, userId)` | Membership + `isGroup === true` (else 400) |
| `requireAdmin(groupId, userId)` | `requireGroup` + `isAdmin` (else 403) |
| `serializeGroup(io, group, userId)` | Full client DTO: members hydrated from `User`, join requests (admins only), `inviteCode` (only for editors), `lastMessage` |
| `sendInvitations(io, group, sender, userIds)` | Upserts `invitation` docs (skips existing pending), pushes `invite` notifications, emits both change events |
| `addMember(io, group, userId)` | 256-member cap, `$addToSet members` + `$pull joinRequests`, marks pending invitations accepted, emits both change events |
| `destroyGroup(io, group)` | Deletes messages (releasing media), invitations, notifications, chat settings, the conversation, and the group image |
| `removeFromGroup(io, group, userId)` | If last member → `destroyGroup`; otherwise rewrites `members`/`admins` (guarantees ≥1 admin), deletes that user's chat setting + notifications |

Endpoints (see full table in [§4.5](#45-api-routes-reference)) cover: list/create/update/delete groups, permissions, invitations (send/list/accept-reject/cancel), invite link preview/join/reset, join requests (accept/reject), member removal, admin promote/demote, leave.

Notable rules:
- `inviteCode` = `crypto.randomBytes(12).toString("hex")` at creation; `previewByCode` is **unauthenticated-unsafe only in that it requires JWT** (route still behind `verifyJWT`) and returns `isMember`/`requested` so the UI can label the button.
- `joinByCode`: already member → `{joined:true}`; `approveJoin:false` → immediate add; otherwise push into `joinRequests` and notify all admins with `join_request`.
- `respondInvitation` requires `to === me && status === "pending"`; `cancelInvitation` requires `from === me`.

### 4.5 API routes reference

Global middleware on every `/api` route: `apiLimiter`. Every route below also runs the middleware listed in its **Middleware** column, in order.

#### Health & static

| Method | Endpoint | Route File | Controller | Purpose | Authentication |
|---|---|---|---|---|---|
| GET | `/` | [app.js](Backend/app.js) | inline | Plain-text greeting | None |
| GET | `/api/health` | [app.js](Backend/app.js) | inline | `{status, db, uptime, timestamp}` | None |
| GET | `/uploads/files/*` | [files.routes.js](Backend/storage/routes/files.routes.js) | `sendStoredFile` | Stream object from S3-compatible storage (Range/ETag/cache) | None (unguessable UUID keys) |
| GET | `/uploads/media/*` | `express.static` in [app.js](Backend/app.js) | — | Local disk uploads | None |

#### Auth & users — mounted at `/api/users` by [routes/users.js](Backend/routes/users.js)

| Method | Endpoint | Route File | Controller | Purpose | Authentication / Middleware |
|---|---|---|---|---|---|
| POST | `/api/users/register` | users.js | `register` | Create account (+optional avatar) | `authLimiter` → `avatarUpload.single("file")` → `verifyFileSignature` |
| POST | `/api/users/login` | users.js | `login` | Get access + refresh tokens | `authLimiter` |
| GET | `/api/users/me` | users.js | `getMe` | Current account | `verifyJWT` |
| GET | `/api/users/search?username=` | users.js | `searchUsers` | Find up to 5 users | `verifyJWT` → `searchLimiter` |
| GET | `/api/users/allUsers` | users.js | `getAllUsers` | All users + conversation previews (sidebar) | `verifyJWT` |
| POST | `/api/users/:userId/block` | users.js | `blockUser` | Block | `verifyJWT` |
| DELETE | `/api/users/:userId/block` | users.js | `unblockUser` | Unblock | `verifyJWT` |
| POST | `/api/users/update-profile` | users.js | `updateProfile` | Username/email/password/avatar | `verifyJWT` → `avatarUpload.single` → `verifyFileSignature` |

#### Token routes — mounted at `/api` by [routes/refreshToken.routes.js](Backend/routes/refreshToken.routes.js)

| Method | Endpoint | Route File | Controller | Purpose | Authentication / Middleware |
|---|---|---|---|---|---|
| POST | `/api/refresh-token` | refreshToken.routes.js | `refreshAccessToken` | New access token | `refreshLimiter` (no JWT) |
| POST | `/api/logout` | refreshToken.routes.js | `logout` | Revoke one refresh token | `verifyJWT` |
| POST | `/api/logout-all` | refreshToken.routes.js | `logoutAll` | Revoke all + disconnect sockets | `verifyJWT` |

#### Messages & notifications — mounted at `/api/messages` by [routes/messages.js](Backend/routes/messages.js)

| Method | Endpoint | Route File | Controller | Purpose | Authentication / Middleware |
|---|---|---|---|---|---|
| POST | `/api/messages/conversation` | messages.js | `createOrGetConversation` | Body `{receiverId}` → 1-1 conversation | `verifyJWT` |
| GET | `/api/messages/conversation/:conversationId` | messages.js | `getMessagesByConversation` | Full visible message list | `verifyJWT` |
| GET | `/api/messages/search/:conversationId?q=` | messages.js | `searchMessages` | In-chat text search (≤50) | `verifyJWT` → `searchLimiter` |
| POST | `/api/messages/media/:conversationId` | messages.js | `sendMediaMessage` | Multipart `file` + optional `text`, `replyTo` | `verifyJWT` → `uploadLimiter` → `mediaUpload.single("file")` → `verifyFileSignature` |
| GET | `/api/messages/notifications` | messages.js | `getNotifications` | 50 newest + unread map | `verifyJWT` |
| PUT | `/api/messages/notifications/read` | messages.js | `markNotificationsRead` | Body `{conversationId?}` or `{system:true}` | `verifyJWT` |

#### Groups — mounted at `/api/groups` by [routes/groups.js](Backend/routes/groups.js) (`router.use(verifyJWT)` applies to all)

| Method | Endpoint | Route File | Controller | Purpose | Extra Middleware |
|---|---|---|---|---|---|
| GET | `/api/groups` | groups.js | `getGroups` | My groups (serialized) | — |
| POST | `/api/groups` | groups.js | `createGroup` | Multipart: `name`, `description`, `memberIds` (JSON string), optional `file` | `uploadLimiter` → `avatarUpload.single` → `verifyFileSignature` |
| GET | `/api/groups/invitations` | groups.js | `getInvitations` | `{received, sent}` | — |
| POST | `/api/groups/invitations/:invitationId` | groups.js | `respondInvitation` | Body `{action:"accept"\|"reject"}` | — |
| DELETE | `/api/groups/invitations/:invitationId` | groups.js | `cancelInvitation` | Sender cancels | — |
| GET | `/api/groups/join/:code` | groups.js | `previewByCode` | Group preview for invite link | — |
| POST | `/api/groups/join/:code` | groups.js | `joinByCode` | Join or request to join | — |
| PATCH | `/api/groups/:groupId` | groups.js | `updateGroup` | Rename/describe/change image | `uploadLimiter` → `avatarUpload.single` → `verifyFileSignature` |
| DELETE | `/api/groups/:groupId` | groups.js | `deleteGroup` | Destroy group | — |
| PUT | `/api/groups/:groupId/permissions` | groups.js | `updatePermissions` | `{editPermission, approveJoin}` | — |
| POST | `/api/groups/:groupId/invitations` | groups.js | `inviteMembers` | Body `{userIds}` | — |
| POST | `/api/groups/:groupId/invite-link` | groups.js | `resetInviteLink` | Rotate `inviteCode` | — |
| POST | `/api/groups/:groupId/leave` | groups.js | `leaveGroup` | Leave | — |
| DELETE | `/api/groups/:groupId/members/:userId` | groups.js | `removeMember` | Admin removes member | — |
| PUT | `/api/groups/:groupId/admins/:userId` | groups.js | `setAdmin` | Body `{admin:true\|false}` | — |
| POST | `/api/groups/:groupId/requests/:userId` | groups.js | `respondJoinRequest` | Body `{action:"accept"\|"reject"}` | — |

#### Chat settings — mounted at `/api/chats` by [routes/chats.js](Backend/routes/chats.js) (`router.use(verifyJWT)` applies to all)

| Method | Endpoint | Route File | Controller | Purpose | Extra Middleware |
|---|---|---|---|---|---|
| GET | `/api/chats/settings` | chats.js | `getSettings` | All settings + prefs + status + blocked | — |
| GET | `/api/chats/starred?conversationId=` | chats.js | `getStarred` | Starred messages | — |
| PUT | `/api/chats/preferences` | chats.js | `updatePreferences` | Notification preference booleans | — |
| PUT | `/api/chats/status` | chats.js | `updateStatus` | Status text (≤140) | — |
| PUT | `/api/chats/:conversationId/settings` | chats.js | `updateSetting` | `{archived?, muted?, wallpaper?}` | — |
| POST | `/api/chats/:conversationId/wallpaper` | chats.js | `uploadWallpaper` | Multipart `file` (image) | `uploadLimiter` → `avatarUpload.single` → `verifyFileSignature` |
| POST | `/api/chats/:conversationId/clear` | chats.js | `clearChat` | Clear for me | — |
| PUT | `/api/chats/:conversationId/disappearing` | chats.js | `setDisappearing` | `{seconds}` | — |

**Total: 44 endpoints.**

### 4.6 Response and error shapes

Success (from [Utilities/ApiResponse.js](Backend/Utilities/ApiResponse.js)):

```json
{ "statusCode": 200, "data": { }, "message": "Users found", "success": true }
```

Error (from [Middleware/Error.middleware.js](Backend/Middleware/Error.middleware.js)):

```json
{ "success": false, "message": "Invalid username or password" }
```

Socket handlers never use HTTP status codes — they return `{ error: "..." }` or `{ ok: true, ... }` as the **acknowledgement payload**.

---

## 5. Database – Complete Data Flow

### 5.1 Connection

[Utilities/DatabaseConnection.js](Backend/Utilities/DatabaseConnection.js) → single `mongoose.connect(config.mongoUri)`. Called only from `waitForDatabase()` in [server.js](Backend/server.js) with retry (10 × 3s). Health endpoint reports `mongoose.connection.readyState === 1`.

### 5.2 Models (7 collections)

#### `MainUser` — [models/userSchema.models.js](Backend/models/userSchema.models.js)

| Field | Type | Notes |
|---|---|---|
| `Username` | String | required, **unique**, trimmed |
| `Email` | String | required, **unique** |
| `Password` | String | required; bcrypt cost 10 via `pre('save')` when modified |
| `ProfileImage` | String | default `null` (URL or `/uploads/media/...`) |
| `status` | String | default `""`, maxlength 140 |
| `notificationPrefs` | Object | 6 booleans: `message, group, invite, status, sound, desktop` (all default `true`) |
| `blockedUsers` | [ObjectId→MainUser] | |
| `lastSeen` | Date | written on socket disconnect |
| `sessionsValidAfter` | Date | global logout cutoff (see `isRevoked`) |
| timestamps | `createdAt`, `updatedAt` | |

**Instance methods:** `comparePassword(candidate)`, `accessToken()` (15m, payload `{id, username, email}`), `refreshToken()` (30d, same payload + `jwtid: crypto.randomUUID()`).
**No indexes declared** other than the implicit unique ones on `Username`/`Email`.

#### `conversation` — [models/conversationSchema.models.js](Backend/models/conversationSchema.models.js)

| Field | Type | Notes |
|---|---|---|
| `members` | [ObjectId→MainUser] | index on `{members:1}` |
| `isGroup` | Boolean | default `false` — **the discriminator for 1-1 vs group** |
| `groupName`, `groupImage`, `groupDescription` | String | group-only (max 60 / null / 500) |
| `admins` | [ObjectId→MainUser] | group-only |
| `createdBy` | ObjectId→MainUser | |
| `editPermission` | `"admins"\|"all"` | default `"admins"` |
| `approveJoin` | Boolean | default `true` (link joins need approval) |
| `inviteCode` | String | `index: true, sparse: true` (only groups have one) |
| `joinRequests` | [ObjectId→MainUser] | |
| `disappearingSeconds` | Number | default `0` (off) |
| `lastMessage` | ObjectId→message | denormalized pointer for previews |

#### `message` — [models/messageSchema.models.js](Backend/models/messageSchema.models.js)

| Field | Type | Notes |
|---|---|---|
| `conversationId` | ObjectId→conversation | required; compound index `{conversationId, createdAt}` |
| `sender` | ObjectId→MainUser | required |
| `text` | String | maxlength 65536 |
| `fileName` | String | original name (≤200 chars at write time) |
| `media` | String | URL or `/uploads/media/...`, default `null` |
| `messageType` | enum `text,image,video,audio,file` | default `text` |
| `isDeleted` | Boolean | "deleted for everyone" tombstone |
| `isEdited` | Boolean | |
| `replyTo` | ObjectId→message | default `null` |
| `isForwarded`, `isPinned` | Boolean | |
| `reactions` | `[{user, emoji}]` | `_id:false` subdocs |
| `mentions` | [ObjectId→MainUser] | computed by `findMentions` |
| `starredBy` | [ObjectId→MainUser] | index `{starredBy:1}` |
| `deletedFor` | [ObjectId→MainUser] | per-user "delete for me" |
| `deliveredTo`, `seenBy` | [ObjectId→MainUser] | read receipts |
| `expiresAt` | Date | index `{expiresAt:1}` for the sweeper |
| timestamps | `createdAt`, `updatedAt` | |

#### `invitation` — [models/invitationSchema.models.js](Backend/models/invitationSchema.models.js)
`{conversation, from, to, status: pending|accepted|rejected}`. Indexes: `{to,status}`, `{from,status}`, and **unique `{conversation,to}`** (one invitation per user per group; upserts flip status).

#### `notification` — [models/notificationSchema.model.js](Backend/models/notificationSchema.model.js)
`{recipient, sender, conversationId, groupId, messageId, type, text, title, isRead}` with `type ∈ message|group_message|mention|invite|join_request|group_info|status`. Index `{recipient, createdAt:-1}`.

#### `refreshToken` — [models/refreshTokenSchema.models.js](Backend/models/refreshTokenSchema.models.js)
`{user, token (sha256 hex), expiresAt}` with a **TTL index** `{expiresAt:1}, expireAfterSeconds: 0` (MongoDB auto-deletes expired tokens) and an index on `token`.

#### `chatSetting` — [models/chatSettingSchema.models.js](Backend/models/chatSettingSchema.models.js)
`{user, conversation, archived, muted, wallpaper, clearedAt}` with **unique `{user, conversation}`** — one row per user per chat (upserted).

### 5.3 Entity relationships

```mermaid
erDiagram
    MainUser ||--o{ conversation : "members (1-1 or group)"
    conversation ||--o{ message : contains
    conversation ||--o{ chatSetting : "per-user settings"
    conversation ||--o{ invitation : "group invites"
    MainUser ||--o{ invitation : "from / to"
    MainUser ||--o{ notification : "recipient / sender"
    MainUser ||--o{ refreshToken : owns
    message ||--o{ message : "replyTo (self ref)"
    message }o--|| conversation : belongsTo
    notification }o--|| message : "messageId (optional)"
    chatSetting }o--|| MainUser : user
```

**How the pieces relate:**
- A **1-1 conversation** has exactly 2 members and `isGroup:false`. There is no separate "friend" or "contact" collection — your chat list is derived from conversations.
- A **group** is the *same* `conversation` collection with `isGroup:true` plus group fields. One model, two shapes.
- **Notifications** reference both `conversationId` and `groupId` (both point at a `conversation` document) so the frontend can route a click to the right opener.
- **`lastMessage`** on conversation is a pointer only (not a copy), so previews are one populate away.

### 5.4 CRUD flows (which UI action hits which collection)

| Operation | Trigger (frontend) | Backend function | Collections touched |
|---|---|---|---|
| Create user | Signup form | `auth.register` | `MainUser` insert |
| Read user list | App boot / after messages | `user.getAllUsers` | `conversation` read + `message` read (preview per chat) |
| Create/open 1-1 | Click a user row | `conversation.createOrGetConversation` | `conversation` find-or-insert |
| Create message | Send button (socket) or media upload (REST) | `message.socket sendMessage` / `media.sendMediaMessage` → `deliverMessage` | `message` insert, `conversation.lastMessage` update, `notification` inserts |
| Read messages | Open a chat | `conversation.getMessagesByConversation` | `chatSetting` read (`clearedAt`), `message` find+populate |
| Update message | Edit / react / pin / delete-everyone | `message.socket editMessage/reactMessage/pinMessage/deleteMessage` | `message` update |
| Delete for me | Delete → "for me" | `message.socket deleteMessage(scope:"me")` | `message.$addToSet deletedFor` |
| Create group | Create-group modal | `group.createGroup` | `conversation` insert, `invitation` upserts, `notification` inserts |
| Update group | Group info modal save | `group.updateGroup` | `conversation` update, `chatSetting`/`notification` untouched |
| Delete group | Group info → Delete | `group.deleteGroup` → `destroyGroup` | `message` delete (+media release), `invitation`, `notification`, `chatSetting`, `conversation` delete |
| Update chat settings | Context menu / wallpaper modal | `chat.updateSetting` / `uploadWallpaper` | `chatSetting` upsert |
| Clear chat | Context menu → Clear | `chat.clearChat` | `chatSetting.clearedAt`, `message.$pull starredBy`, `notification` delete |
| Block user | Profile modal / chat menu | `user.blockUser` | `MainUser.blockedUsers` update |
| Mark read | Open chat / bell "mark all" | `notification.markNotificationsRead` | `notification` updateMany + `message` seenBy update |

---

## 6. Real-Time Communication – Socket.IO Deep Dive

### 6.1 Server initialization

[Backend/server.js](Backend/server.js):

```js
const io = new Server(server, { cors: { origin: allowedOrigins, methods: ["GET","POST"] } });
require("./Sockets")(io);                                  // auth middleware + handlers
require("./Sockets/expiry").startExpirySweeper(io);        // 10s disappearing-message sweeper
app.set("io", io);                                         // controllers reach it via req.app.get("io")
```

### 6.2 Handshake authentication

[Backend/Sockets/index.js](Backend/Sockets/index.js) registers `io.use(...)`:

1. Read `socket.handshake.auth.token` (the frontend supplies it from `sessionStorage.accessToken` via the `auth` callback in [Frontend/src/socket.js](Frontend/src/socket.js)).
2. Missing → `next(new Error("Authentication error"))`.
3. `jwt.verify(token, config.jwt.secret)` → load user (`-Password`) → reject if user missing **or** `isRevoked`.
4. On success: `socket.user = user` (full Mongoose doc available to every handler).

### 6.3 Connection lifecycle

```mermaid
sequenceDiagram
    participant C as React (useRealtime)
    participant S as socket.js client
    participant B as Socket.IO server
    participant DB as MongoDB

    C->>S: socket.connect()
    S->>B: handshake {auth:{token}}
    B->>B: jwt.verify + User.findById + isRevoked
    B-->>S: connect (or connect_error)
    B->>B: socket.join(userId)  [user.socket.js]
    B-->>C: broadcast userOnline {userId}
    B->>DB: markDelivered(io, userId) for every conversation
    B-->>C: messagesDelivered per conversation (if any changed)
    Note over C,B: heartbeats / ping-pong keep it alive
    C->>S: socket.disconnect() on logout or unmount
    B->>B: socket leaves rooms
    alt last connection for this user
        B-->>C: userOffline {userId, lastSeen}
        B->>DB: User.lastSeen = now
    end
```

Details:
- **Rooms:** every socket joins a room named its own `userId` (`socket.join(userId)` in [user.socket.js](Backend/Sockets/user.socket.js)). That is how targeted emits work: `io.to(String(userId)).emit(...)`.
- **Online determination:** `io.sockets.adapter.rooms.has(userId)` — the same check powers `toPublicUser().isOnline`.
- **Multi-tab:** the `disconnect` handler first checks `isOnline()`; if another socket is still in the room, it returns early (no `userOffline` emitted, no `lastSeen` written).
- **Server-forced disconnects** (logout-all) arrive at the client as reason `"io server disconnect"`, which `useRealtime` handles by entering its re-connect poll loop.

### 6.4 Complete socket event reference

#### Client → Server (9 events)

| Event Name | Direction | Trigger | Payload | Listener Location | Purpose |
|---|---|---|---|---|---|
| `sendMessage` | C→S | Enter in composer / retry | `{conversationId, text, replyTo?}` | [message.socket.js](Backend/Sockets/message.socket.js) | Persist + fan out a text message |
| `forwardMessage` | C→S | Forward modal "Forward" | `{messageId, conversationIds[], userIds[]}` (≤10 targets) | message.socket.js | Copy a message into other chats |
| `editMessage` | C→S | Inline edit save | `{messageId, text}` | message.socket.js | Update text + mentions (sender only) |
| `deleteMessage` | C→S | Delete dialog | `{messageId, scope:"me"\|"everyone"}` | message.socket.js | Soft-hide or tombstone |
| `reactMessage` | C→S | Reaction chip | `{messageId, emoji}` (≤8 chars) | message.socket.js | Add/replace/remove my reaction |
| `pinMessage` | C→S | Menu → Pin/Unpin | `{messageId}` | message.socket.js | Toggle `isPinned` |
| `starMessage` | C→S | Menu → Star/Unstar | `{messageId}` | message.socket.js | Toggle my `starredBy` |
| `typing` | C→S | Keystroke | `{receiverId}` or `{conversationId}` | [user.socket.js](Backend/Sockets/user.socket.js) | Forwarded as `userTyping`/`groupTyping` |
| `stopTyping` | C→S | 2s idle / send / unmount | same as `typing` | user.socket.js | Clears typing state |

All message events are wrapped by a local `handle(event, handler)` helper that applies `createSocketLimiter(30, 10000)` (max 30 events / 10s per socket, from [guard.js](Backend/Sockets/guard.js)), catches exceptions, and replies through the **acknowledgement callback**.

#### Server → Client (20 events)

| Event Name | Direction | Trigger | Payload | Listener Location (frontend) | Purpose |
|---|---|---|---|---|---|
| `receiveMessage` | S→C | Any new message | full client message object | useRealtime → `addMessage` | Append to open chat + refresh sidebar |
| `messagePatched` | S→C | react/pin/star | `{messageId, changes}` | useRealtime → `messagePatched` | Partial in-place update |
| `messageEdited` | S→C | editMessage | `{messageId, text}` | useRealtime → `messageEdited` | Update text, set `isEdited` |
| `messageDeleted` | S→C | delete for everyone | `{messageId}` | useRealtime → `messageDeleted` | Tombstone in place |
| `messageRemoved` | S→C | delete for me / expiry sweeper | `{messageId}` | useRealtime → `removeMessage` | Remove from array entirely |
| `messagesDelivered` | S→C | recipient connects | `{conversationId, userId}` | useRealtime → `messagesDelivered` | Double-tick updates |
| `messagesSeen` | S→C | recipient opens/reads chat | `{conversationId, userId}` | useRealtime → `messagesSeen` | Blue double-tick |
| `userJoined` | S→C | successful registration | public user | useRealtime → `upsertUser` | Add new user to everyone's list |
| `userUpdated` | S→C | profile/status change | public user | useRealtime → `upsertUser` (not self) | Sync name/avatar/status |
| `userOnline` | S→C | socket connects | `{userId}` | useRealtime → `setPresence` | Green dot |
| `userOffline` | S→C | last socket disconnects | `{userId, lastSeen}` | useRealtime → `setPresence` | Last-seen label |
| `userTyping` | S→C | forwarded typing (1-1) | `{senderId}` | useRealtime → `setTyping` | "typing..." |
| `userStopTyping` | S→C | forwarded stopTyping | `{senderId}` | useRealtime → `setTyping(isTyping:false)` | Clear typing |
| `groupTyping` | S→C | group typing | `{conversationId, userId, isTyping}` | useRealtime → `setGroupTyping` | Per-group typing list |
| `groupsChanged` | S→C | any group mutation | `{groupId}` | useRealtime → `loadGroups` (refetch) | Keep group list fresh |
| `invitationsChanged` | S→C | invite/accept/reject/cancel | (none) | useRealtime → `loadInvitations` | Keep badge fresh |
| `chatSettingsChanged` | S→C | my own setting changed | `{conversationId, setting}` | useRealtime → `setChatSetting` | Sync settings across my tabs |
| `disappearingChanged` | S→C | timer changed | `{conversationId, seconds}` | useRealtime → `disappearingChanged` + `setGroupTimer` | Update timer UI |
| `newNotification` | S→C | `pushNotification()` | notification + sender + message preview | useRealtime → `newNotification` handler | Toast, bell, sound, desktop |
| `blockedChanged` | S→C | I blocked/unblocked | `{blocked: [ids]}` | useRealtime → (settings updated via REST response too) | Keep block list in sync |

> The frontend does **not** listen for `blockedChanged` in `useRealtime`'s handler map; the block list is updated from the REST response in the components that perform the block. `blockedChanged` still exists server-side for multi-tab sync — **Not verified** whether any client listener consumes it (no `socket.on("blockedChanged")` found in `Frontend/src`).

### 6.5 Delivery pipeline (`deliver.js`)

[Backend/Sockets/deliver.js](Backend/Sockets/deliver.js) is the shared heart used by **both** the socket `sendMessage` handler and the REST `sendMediaMessage` controller:

```mermaid
sequenceDiagram
    participant UI as React Component
    participant SK as socket client
    participant MS as message.socket / media.controller
    participant DV as deliver.js
    participant DB as MongoDB
    participant IO as Socket.IO
    participant RC as Recipient UI

    UI->>SK: emit sendMessage (or POST media)
    SK->>MS: payload + ack callback
    MS->>MS: validate text, membership, block state, replyTo
    MS->>DV: deliverMessage(io, conversation, message, sender)
    DV->>DV: deliveredTo = members currently in a room
    DV->>DV: mentions = findMentions(text) for groups
    DV->>DB: message.save()
    DV->>DB: Conversation.findByIdAndUpdate(lastMessage)
    DV->>IO: emitToMembers receiveMessage → all members
    IO-->>RC: receiveMessage (append bubble)
    DV->>DV: for each receiver: type = message | group_message | mention
    DV->>DB: Notification.create(...) per receiver
    DV-->>IO: pushNotification → emit newNotification to each receiver
    IO-->>RC: newNotification (toast/sound/desktop/badge)
    DV-->>MS: return data
    MS-->>SK: ack {message: data}
    SK-->>UI: confirmMessage({tempId, message})
```

`emitToMembers(io, conversation, event, payload)` = `io.to(conversation.members.map(String)).emit(...)` — every member's room receives it, including the sender (that's how the sender's *other tabs* stay in sync).

### 6.6 Receipts (`receipts.js`)

- **`markDelivered(io, userId)`** — called on every socket connect. For each of my conversations: `updateMany` messages where `sender != me` and `deliveredTo` doesn't include me → `$addToSet deliveredTo`; if anything changed, emit `messagesDelivered` to that conversation's members.
- **`markSeen(io, conversation, userId)`** — called when I open/read a conversation (via `markConversationRead` → `PUT /messages/notifications/read`) → `$addToSet seenBy + deliveredTo` → emit `messagesSeen`.

### 6.7 Typing protocol

Frontend (`input.jsx`): keystroke → `emit("typing", target)` → reset a 2s timer that emits `stopTyping`. Send or unmount → immediate `stopTyping`.
Backend (`user.socket.js` `forwardTyping`): for `{conversationId}` it verifies group membership and fans out `groupTyping` to the *other* members; for `{receiverId}` it does a direct `io.to(receiverId).emit("userTyping"/"userStopTyping", {senderId})`.

### 6.8 Disappearing messages sweeper

[Backend/Sockets/expiry.js](Backend/Sockets/expiry.js) — every **10 seconds** (`SWEEP_MS`), fetch up to 200 messages with `expiresAt <= now`, then per message: `releaseMedia` (delete the file only if no other message references it), `Message.deleteOne`, `Notification.deleteMany({messageId})`, and `messageRemoved` to the conversation members. The interval is `unref()`'d so it never blocks process exit.

---

## 7. Complete User Interaction Flows

> Each flow traces one user action end-to-end. "Frontend" = what happens in the browser, "Backend" = HTTP or socket handling, "DB" = MongoDB.

### 7.1 Application initialization (cold start, already logged in)

**1. Overview** — Restore the session, render the shell, load all lists, connect the socket.

**2. Starting point** — User opens `/`.

**3. Frontend execution**
1. `index.html` loads → static SEO meta + JSON-LD present immediately.
2. [main.jsx](Frontend/src/main.jsx): `initTheme()` → `injectStructuredData()` → render `<Provider>` → `<BrowserRouter>` → `<App/>`.
3. [App.jsx](Frontend/src/App.jsx) route `/` → `<ProtectedRoute/>`.
4. `isSignedIn()` decodes tokens from `sessionStorage` → true → render `Session`.
5. `Session` mounts `useRealtime()`:
   - registers all socket handlers,
   - `loadEverything()` fires 5 parallel GETs (`/users/allUsers`, `/groups`, `/groups/invitations`, `/chats/settings`, `/messages/notifications`),
   - `requestNotificationPermission()`,
   - `socket.connect()`.
6. Meanwhile `Home` lazy-loads → `SidebarSkeleton`/`ChatSkeleton` shown by `Suspense`.

**4. Backend execution** — each GET passes `apiLimiter` → `verifyJWT` → its controller (no socket events yet).

**5. Database operations** — reads across `MainUser`, `conversation`, `message` (previews), `chatSetting`, `invitation`, `notification`.

**6. Response** — five JSON payloads dispatched into Redux (`setUsers`, `setGroups`, `setInvitations`, `loadSettings`, `loadNotifications`).

**7. UI update** — sidebar rows appear; unread badges appear; socket connects → server joins my room and broadcasts `userOnline`.

```mermaid
flowchart LR
    A[index.html + main.jsx] --> B[ProtectedRoute]
    B --> C[useRealtime mounts]
    C --> D[5 parallel GETs]
    C --> E[socket.connect]
    D --> F[Redux slices populated]
    E --> G[server: join room + userOnline]
    F --> H[Sidebar renders rows]
```

**8. Related files:** [main.jsx](Frontend/src/main.jsx), [App.jsx](Frontend/src/App.jsx), [ProtectedRoute.jsx](Frontend/src/Components/authantication/ProtectedRoute/ProtectedRoute.jsx), [useRealtime.js](Frontend/src/hooks/useRealtime.js), [app.js](Backend/app.js)

---

### 7.2 Registration

**1. Overview** — Create an account with an optional avatar.

**2. Starting point** — `/signup` → [Singin.jsx](Frontend/src/Components/authantication/Singin/Singin.jsx) (folder/file names are misspelled in the repo: "Singin" = Sign Up).

**3. Frontend execution**
- `handlePhoto` validates ≤5MB and creates an object URL preview.
- `handleSubmit` builds `FormData` with `username`, `email`, `password`, optional `file` → `api.post(ENDPOINTS.USERS.REGISTER, data)`.
- Axios sends `multipart/form-data` (the interceptor still attaches the Bearer header if present — usually absent at signup).
- On success → `navigate("/login", {state:{registered:true}})` (Login shows a success line).

**4. Backend execution** — `POST /api/users/register`: `authLimiter` → `avatarUpload.single("file")` (writes `Backend/uploads/media/<uuid>.<ext>`) → `verifyFileSignature` (magic bytes) → `register` controller → validators → duplicate check → `User.create` → **schema `pre('save')` bcrypt-hashes** → `storeFile` (hybrid chain, see [§9](#9-file-upload-and-storage-architecture)) → `io.emit("userJoined")` → `201`.

**5. Database** — insert into `MainUser` (unique index on `Username`/`Email` → duplicate → Mongo error `11000` → mapped to 409 by the error middleware).

**6. Response** — `{statusCode:201, data:{id, username, email, profileImage}, message:"User registered successfully"}`.

**7. UI** — redirected to login with "Account created. Please sign in."

```mermaid
sequenceDiagram
    participant F as Singin.jsx
    participant A as axios
    participant R as routes/users.js
    participant AC as auth.controller
    participant M as MediaUpload + FileSignature
    participant ST as storage.js
    participant DB as MongoDB
    participant IO as Socket.IO
    F->>A: POST /api/users/register (FormData)
    A->>R: authLimiter → multer → verifyFileSignature
    R->>AC: register(req,res)
    AC->>AC: assertUsername/Email/Password
    AC->>DB: User.create (pre-save bcrypt)
    AC->>ST: storeFile(avatar)
    ST-->>AC: url
    AC->>IO: emit userJoined
    AC-->>F: 201 ApiResponse
    F->>F: navigate /login
```

**8. Related files:** [Singin.jsx](Frontend/src/Components/authantication/Singin/Singin.jsx), [auth.controller.js](Backend/Controller/auth.controller.js), [userSchema.models.js](Backend/models/userSchema.models.js), [MediaUpload.middleware.js](Backend/Middleware/MediaUpload.middleware.js), [storage.js](Backend/Utilities/storage.js)

---

### 7.3 Login

**1. Overview** — Exchange credentials for an access + refresh token pair.

**2. Starting point** — `/login` → [Login.jsx](Frontend/src/Components/authantication/Login/Login.jsx) form submit.

**3. Frontend** — `api.post(ENDPOINTS.USERS.LOGIN, {username, password})` → on success `saveTokens(account)` + `saveAccount(account)` + `dispatch(setUser(account))` → read `sessionStorage.afterLogin` (set by ProtectedRoute for invite links) → `navigate(next || "/")`.

**4. Backend** — `authLimiter` → `login`: find by `Username` → `comparePassword` (bcrypt) → `issueTokens` (creates a `refreshToken` document holding `sha256(token)`) → `200 { ...toAccount, accessToken, refreshToken }`.

**5. DB** — read `MainUser`; insert `refreshToken`.

**6/7. Response & UI** — tokens land in `sessionStorage`; navigating to `/` mounts `Session` → `useRealtime` connects the socket using the fresh access token.

**8. Related files:** [Login.jsx](Frontend/src/Components/authantication/Login/Login.jsx), [auth.controller.js](Backend/Controller/auth.controller.js), [tokens.js](Backend/Utilities/tokens.js), [session.js](Frontend/src/Utilities/session.js)

---

### 7.4 Opening a 1-1 chat

**1. Overview** — Turn a user row into an open conversation with messages.

**2. Starting point** — Sidebar row click (`Chats.jsx handleClick`) or a search result (`Search.jsx choose`) or a profile modal "Send message".

**3. Frontend execution** ([useOpenChat.js](Frontend/src/hooks/useOpenChat.js))
1. `const request = ++latestRequest` (module-level counter — guards against out-of-order responses when the user clicks quickly).
2. If not on `/`, `navigate("/")`.
3. `dispatch(openingChat(userId))` → resets `chat` slice, `loadingMessages: true` → skeleton shows.
4. `POST /api/messages/conversation {receiverId}` → `{_id, disappearingSeconds}`.
5. `dispatch(conversationReady({conversationId, disappearingSeconds}))`.
6. `GET /api/messages/conversation/:id` → `dispatch(messagesLoaded(...))` + `dispatch(highlightMessage(messageId))` (for jumps from notifications/search).
7. `markConversationRead(dispatch, conversationId)` → optimistic `markRead` + `PUT /messages/notifications/read`.
8. Errors → `openFailed()` → notice "Could not open this chat."

**4. Backend** — `verifyJWT` → `createOrGetConversation` (find or insert) → `verifyJWT` → `getMessagesByConversation` (`requireMemberConversation` → `getClearedAt` → visible-filtered find + populate) → `markNotificationsRead` (updateMany + `markSeen` → possibly emits `messagesSeen` to members).

**5. DB** — `conversation` find/insert; `chatSetting` read; `message` find; `notification` updateMany; `message` updateMany (`seenBy`).

**6/7.** Two JSON responses; the pane switches from skeleton to real messages; auto-scrolled to bottom by `Messages`' effect.

**8. Related files:** [useOpenChat.js](Frontend/src/hooks/useOpenChat.js), [conversation.controller.js](Backend/Controller/conversation.controller.js), [chat.js](Backend/Utilities/chat.js), [membership.js](Backend/Utilities/membership.js)

---

### 7.5 Sending a private (text) message

**1. Overview** — Optimistic send over the socket with guaranteed server confirmation.

**2. Starting point** — Composer `input.jsx` → Enter or Send button.

**3. Frontend** ([useSendMessage.js](Frontend/src/hooks/useSendMessage.js))
1. Build `tempId = temp-<timestamp>-<random>` and `dispatch(addMessage({...status:"sending"}))` → bubble appears instantly with "sending...".
2. `socket.timeout(10000).emit("sendMessage", {conversationId, text, replyTo?._id}, cb)`.
3. Also: clear text, clear reply, emit `stopTyping`, close emoji picker (in `input.submit`).
4. Ack callback:
   - error or `response.error` → `failMessage(tempId)` (bubble shows "Not sent. Retry") + `setNotice(...)`.
   - success → `confirmMessage({tempId, message: response.message})` (temp replaced by the real doc; if `receiveMessage` already arrived from the broadcast, the temp is simply removed).

**4. Backend** (per-socket limiter 30/10s) → validate text → `findMemberConversation` → `isConversationBlocked` → resolve `replyTo` → build `Message` with `expiresAt: expiryFor(conversation)` → `deliverMessage` (DB save, `lastMessage` update, `receiveMessage` broadcast, per-receiver `Notification` + `newNotification`) → ack `{message}`.

**5. DB** — insert `message`; update `conversation.lastMessage`; insert N `notification` docs.

**6/7.** Ack returns to the sender; other members get `receiveMessage` via broadcast; their Redux `addMessage` appends (their `isForActiveChat` check decides whether it shows immediately or only refreshes the sidebar via `refreshLists`).

```mermaid
sequenceDiagram
    participant U as User
    participant I as input.jsx
    participant S as useSendMessage
    participant R as Redux chatSlice
    participant SK as socket
    participant B as message.socket
    participant D as deliver.js
    participant M as MongoDB
    U->>I: presses Enter
    I->>S: sendMessage(conversationId, text, replyTo)
    S->>R: addMessage(tempId, status sending)
    R-->>U: bubble shows "sending..."
    S->>SK: emit sendMessage + timeout 10s
    SK->>B: handler
    B->>B: validate + membership + block check
    B->>D: deliverMessage
    D->>M: message.save + conversation.lastMessage
    D-->>SK: receiveMessage broadcast to members
    D->>M: Notification x N
    D-->>SK: newNotification x N
    B-->>SK: ack {message}
    SK-->>S: callback
    S->>R: confirmMessage(tempId → real message)
    R-->>U: ticks appear
```

**8. Related files:** [useSendMessage.js](Frontend/src/hooks/useSendMessage.js), [message.socket.js](Backend/Sockets/message.socket.js), [deliver.js](Backend/Sockets/deliver.js), [chatSlice.js](Frontend/src/store/chatSlice.js)

---

### 7.6 Receiving a message (the other side)

**Frontend:** `useRealtime` `receiveMessage` handler → `addMessage(message)` (appends only if it belongs to the open conversation and isn't a duplicate) → `refreshLists()` (debounced 300ms refetch of users + groups so the sidebar preview/unread updates) → separate `newNotification` handler may play sound / show desktop alert / toast / auto-mark-read.

**Backend:** nothing — pure emit from `deliverMessage`.

**DB:** none at receive time (the write already happened in the sender's request).

**Related:** [useRealtime.js](Frontend/src/hooks/useRealtime.js), [notificationRules.js](Frontend/src/Utilities/notificationRules.js), [sound.js](Frontend/src/Utilities/sound.js)

---

### 7.7 Typing indicators

**Frontend:** `input.jsx` `announceTyping()` → `socket.emit("typing", {receiverId} | {conversationId})` → 2s timer → `stopTyping`. `Chat.jsx` shows the three-dot bubble when `users.typingIds` includes the other user; `Chats.jsx` row shows "typing..."; `ChatHeader` shows "X, Y typing..." for groups.

**Backend:** `user.socket.js forwardTyping` → verifies membership for group targets → `groupTyping` to other members, or `userTyping`/`userStopTyping` to the direct receiver's room.

**DB:** none.

**Related:** [user.socket.js](Backend/Sockets/user.socket.js), [input.jsx](Frontend/src/Components/Pages/Home_Components/input.jsx)

---

### 7.8 Read receipts (delivered / seen)

**Delivered:** on every socket connect → `markDelivered` → DB `updateMany` + `messagesDelivered` emit → `chatSlice.messagesDelivered` adds the user to `deliveredTo` → ticks become double.

**Seen:** opening a chat → `markConversationRead` → `PUT /messages/notifications/read` → `markSeen` → DB `updateMany` + `messagesSeen` emit → `chatSlice.messagesSeen` → ticks turn blue ("Read").

**Rendering:** `Message.jsx deliveryState()` compares `seenBy.length` / `deliveredTo.length` against `recipients` (group members − 1, or 1 for 1-1).

**Related:** [receipts.js](Backend/Sockets/receipts.js), [useOpenChat.js](Frontend/src/hooks/useOpenChat.js), [Message.jsx](Frontend/src/Components/Pages/Home_Components/Message.jsx)

---

### 7.9 Message lifecycle actions (edit / delete / react / pin / star / forward / reply / copy)

All originate from the `Message` context menu (right-click, long-press, or the ⋯ button) and go through `request(event, payload)` = `socket.timeout(10000).emit` with an error ack → `setNotice`.

| Action | Event | Backend effect | Broadcast |
|---|---|---|---|
| Edit | `editMessage` | sender-only; sets `text`, `isEdited`, recomputes `mentions` | `messageEdited` to members |
| Delete for me | `deleteMessage {scope:"me"}` | `$addToSet deletedFor`, `$pull starredBy` | `messageRemoved` **to me only** |
| Delete for everyone | `deleteMessage {scope:"everyone"}` | sender-only; tombstone text, clears media/pin/reactions, `releaseMedia` | `messageDeleted` to members |
| React | `reactMessage` | replaces/removes my entry in `reactions` | `messagePatched {reactions}` to members |
| Pin | `pinMessage` | toggles `isPinned` | `messagePatched {isPinned}` to members |
| Star | `starMessage` | `$addToSet`/`$pull starredBy` | `messagePatched {isStarred}` **to me only** |
| Forward | `forwardMessage` | 1–10 targets, skips blocked conversations, copies text/media with `isForwarded:true` | normal `receiveMessage` per target |
| Reply | (local) | `setReplyingTo` → included as `replyTo` on next send | — |
| Copy | (local) | `navigator.clipboard.writeText` | — |
| Retry | (local) | `removeMessage(tempId)` + re-send via `useSendMessage` | — |

**Related:** [Message.jsx](Frontend/src/Components/Pages/Home_Components/Message.jsx), [message.socket.js](Backend/Sockets/message.socket.js)

---

### 7.10 User search (sidebar)

**Frontend** ([Search.jsx](Frontend/src/Components/Pages/Home_Components/Search.jsx)): 300ms debounce on `query` → `GET /users/search?username=` (cancelled via an `active` flag) → renders results → click/Enter → `reset()` + `openChat(user.id)`. Supports ArrowUp/ArrowDown/Escape keyboard navigation.

**Backend:** `verifyJWT` → `searchLimiter` → `searchUsers` (escaped regex, limit 5, excludes self).

**DB:** `MainUser.find` with regex on `Username`.

**Related:** [Search.jsx](Frontend/src/Components/Pages/Home_Components/Search.jsx), [user.controller.js](Backend/Controller/user.controller.js)

---

### 7.11 Creating a group

**Frontend** ([CreateGroupModal.jsx](Frontend/src/Components/Groups/CreateGroupModal.jsx)): name (≤60, required), description (≤500), optional image, `UserPicker` multi-select → `FormData{name, description, memberIds: JSON.stringify([...]), file?}` → `POST /groups` → `closeModal()`.

**Backend:** `verifyJWT` → `uploadLimiter` → multer → signature check → `createGroup`: validate name/desc (delete temp file on failure) → `Conversation.create({isGroup:true, ..., inviteCode: randomBytes(12).hex, members:[me], admins:[me]})` → `sendInvitations` (upsert invitations for each selected non-member, `invite` notifications, `invitationsChanged` to sender + invitees) → `groupsChanged` to me → `serializeGroup` → `201`.

**DB:** insert `conversation`; upsert N `invitation`; insert N `notification`.

**Response/UI:** modal closes; `groupsChanged` triggers `loadGroups()` in `useRealtime`, so the new group appears in the Groups tab.

**Related:** [CreateGroupModal.jsx](Frontend/src/Components/Groups/CreateGroupModal.jsx), [group.controller.js](Backend/Controller/group.controller.js)

---

### 7.12 Group invitations (send / accept / reject / cancel)

- **Send:** GroupInfoModal → `UserPicker` → `POST /groups/:id/invitations {userIds}` → `sendInvitations`.
- **View:** bell-less "Mail" button in `Home` header → `openModal({name:"invitations"})` → `InvitationsModal` reads `groups.invitations` from Redux (loaded at boot and refreshed on `invitationsChanged`).
- **Accept/Reject:** `POST /groups/invitations/:id {action}` → accept → `addMember` (updates members, marks invitation accepted, `groupsChanged` to all members + `invitationsChanged`); reject → set status `rejected`.
- **Cancel (sender):** `DELETE /groups/invitations/:id` → deletes the doc → `invitationsChanged` to both parties.

**Related:** [InvitationsModal.jsx](Frontend/src/Components/Groups/InvitationsModal.jsx), [group.controller.js](Backend/Controller/group.controller.js)

---

### 7.13 Join by invite link + join requests

**Frontend:** share link `${origin}/join/${inviteCode}` (built in `GroupInfoModal`). Opening it (protected route) → [JoinGroup.jsx](Frontend/src/Components/Groups/JoinGroup.jsx):

1. `GET /groups/join/:code` → preview `{name, image, description, memberCount, approveJoin, isMember, requested}`.
2. Button label: "Open group" (member) / "Request to join" (`approveJoin:true`) / "Join group" (open group).
3. `POST /groups/join/:code` → `{joined, conversationId}`.
   - `joined:false` → local `requested:true` → "Request sent."
   - `joined:true` → `GET /groups` → `setGroups` → `openGroup(conversationId)`.

**Backend `joinByCode`:** already member → success; open group → `addMember`; otherwise `$addToSet joinRequests` + `join_request` notification to every admin + `groupsChanged` to admins.

**Admin approval:** `GroupInfoModal` "Join requests" section → `POST /groups/:groupId/requests/:userId {action}` → accept = `addMember` + `group_info` notification to the user; reject = `$pull joinRequests` + `groupsChanged` to admins.

**Related:** [JoinGroup.jsx](Frontend/src/Components/Groups/JoinGroup.jsx), [group.controller.js](Backend/Controller/group.controller.js)

---

### 7.14 Group administration (permissions, members, admins, leave, delete)

All driven from [GroupInfoModal.jsx](Frontend/src/Components/Groups/GroupInfoModal.jsx) via `run(request, success)` which catches errors into a status line:

| UI action | HTTP call | Backend guard |
|---|---|---|
| Save name/description/image | `PATCH /groups/:id` | membership + `canEditGroup` |
| Change "edit group info and invite" | `PUT /groups/:id/permissions` | `requireAdmin` |
| Toggle "approve new members" | same | `requireAdmin` |
| Copy/reset invite link | `POST /groups/:id/invite-link` | `requireAdmin` |
| Promote/demote admin | `PUT /groups/:id/admins/:userId` | `requireAdmin`, never zero admins |
| Remove member | `DELETE /groups/:id/members/:userId` | `requireAdmin`, cannot remove self |
| Leave | `POST /groups/:id/leave` | membership (auto-destroys group if last member) |
| Delete | `DELETE /groups/:id` | `requireAdmin` → `destroyGroup` (cascades) |

Every mutation ends with `groupsChanged` (clients refetch the whole group list — the DTO is rebuilt server-side).

---

### 7.15 Chat settings (mute / archive / wallpaper / clear / disappearing)

- **Entry points:** `ChatActionsMenu` (header ⋯, sidebar right-click/long-press) and `ChatMenu`.
- **Mute/Archive:** `PUT /chats/:conversationId/settings {muted|archived}` → `saveSetting` upsert → `chatSettingsChanged` to my room → `settingsSlice.setChatSetting` → sidebar filter/badge updates immediately.
- **Wallpaper:** `WallpaperModal` — named swatches via `PUT .../settings {wallpaper:"mint"}` or an uploaded image via `POST .../wallpaper` (multipart). Old custom image file is deleted when replaced.
- **Clear:** `ConfirmDialog` → `POST .../clear` → frontend clears `messages`, marks read, and refetches users + groups.
- **Disappearing:** `DisappearingModal` → `PUT .../disappearing {seconds}` (admin-only for groups) → `disappearingChanged` broadcast updates every member's UI; new messages get `expiresAt` and are swept by [expiry.js](Backend/Sockets/expiry.js).

**Related:** [ChatActionsMenu.jsx](Frontend/src/Components/Chat_Features/ChatActionsMenu.jsx), [ChatOptionsModal.jsx](Frontend/src/Components/Chat_Features/ChatOptionsModal.jsx), [chat.controller.js](Backend/Controller/chat.controller.js)

---

### 7.16 Editing your profile (username, email, password, avatar)

**Frontend** ([UpdateProfile.jsx](Frontend/src/Components/authantication/UpdateProfile/UpdateProfile.jsx)):
1. Mount → `GET /users/me` → populate form + `saved` baseline.
2. `hasChanges` gates the Save button.
3. Submit → `FormData{username, email, password?, currentPassword?, file?, removePhoto?}` → `POST /users/update-profile`.
4. On success: `saveTokens` + `saveAccount` + `setUser` (response includes **new tokens if the password changed**) + reset local state + success message.
5. "Log out from all devices" → `useLogout({everywhere:true})` → `POST /logout-all`.

**Backend** — see [user.controller updateProfile](Backend/Controller/user.controller.js): validate → save → delete old avatar → **password change ⇒ `revokeSessions` (sets `sessionsValidAfter`, deletes refresh tokens, disconnects that user's sockets) + issue new tokens** → `userUpdated` broadcast.

**DB:** `MainUser` update; `refreshToken` deleteMany (on password change); storage delete of the old image.

**Related:** [UpdateProfile.jsx](Frontend/src/Components/authantication/UpdateProfile/UpdateProfile.jsx), [user.controller.js](Backend/Controller/user.controller.js), [sessions.js](Backend/Utilities/sessions.js)

---

### 7.17 Block / unblock

- **Where:** `ProfileModal`, `ChatActionsMenu` (with `ConfirmDialog` for block), and the blocked bar inside `Chat.jsx`.
- **Flow:** `POST|DELETE /users/:userId/block` → `$addToSet`/`$pull blockedUsers` → response `{blocked:[...]}` → `settingsSlice.setBlocked`.
- **Enforcement:** socket `sendMessage` and `forwardMessage` check `isConversationBlocked` → `{error:"You cannot message this contact"}`. The composer itself is hidden when `settings.blocked` includes the user (UI-level), with an Unblock shortcut.
- Groups are **never** blocked (`isConversationBlocked` returns false for `isGroup`).

**Related:** [blocks.js](Backend/Utilities/blocks.js), [ProfileModal.jsx](Frontend/src/Components/Chat_Features/ProfileModal.jsx)

---

### 7.18 Notifications (in-app bell, toast, desktop, sound)

1. **Creation** — `pushNotification()` in [deliver.js](Backend/Sockets/deliver.js) inserts a `notification` doc and emits `newNotification` to the recipient's room. Also used by group invites, join requests, approvals, and status changes.
2. **Receipt** — `useRealtime` `newNotification`:
   - If I'm actively reading that conversation → silently `markConversationRead` and return (no badge).
   - Else compute `isSilenced(notification, settings)` (preference off, or chat muted — **mentions bypass mute**) → `addNotification({...,silent})`.
   - If not silent: `playMessageSound()` (if `preferences.sound`), `showDesktopNotification(...)` (if `preferences.desktop`), and set `notification.toast`.
3. **Toast UI** — [NotificationToast.jsx](Frontend/src/Components/Notifications/NotificationToast.jsx) auto-hides after 5s; click → `useOpenNotification(notification)` routes by type.
4. **Bell UI** — [NotificationBell.jsx](Frontend/src/Components/Notifications/NotificationBell.jsx) shows `selectUnreadCount`, lists items, "Mark all read" → `PUT /messages/notifications/read` with no body (marks **all** my unread).
5. **Navigation routing** ([useOpenNotification](Frontend/src/hooks/useOpenChat.js)):

| `type` | Action |
|---|---|
| `invite` | mark system read → open `invitations` modal |
| `join_request` | mark system read → open `groupInfo` modal for that group |
| `group_info` | open the group |
| `group_message` / `mention` | `openGroup(conversationId, messageId)` |
| `status` / default | `openChat(sender._id, messageId)` |

**Related:** [notification.controller.js](Backend/Controller/notification.controller.js), [notificationSlice.js](Frontend/src/store/notificationSlice.js), [useRealtime.js](Frontend/src/hooks/useRealtime.js)

---

### 7.19 Sending media (images, video, audio, PDF)

**Frontend**
1. Pick via the 🖼 or 📎 buttons, drag-and-drop onto the chat pane, or paste → `useAttachments.addFiles` (validates MIME ∈ `ACCEPTED_MEDIA` and size ≤25MB, caps at 10 files, creates object URLs).
2. `MediaPreview` overlay: choose file, add per-file caption, review → `send()` loops over attachments, each as its own `FormData{text, replyTo?, file}` → `POST /messages/media/:conversationId`.
3. Each success → `dispatch(addMessage(res.data.data))` (the REST response carries the fully delivered message) → `removeAttachment`.

**Backend** — `verifyJWT` → `uploadLimiter` → `mediaUpload.single("file")` (disk) → `verifyFileSignature` → `sendMediaMessage` → membership/caption checks → `storeFile` (hybrid chain) → `deliverMessage` (same pipeline as text: broadcast + notifications).

**DB** — insert `message` with `media` URL + `messageType`; update `conversation.lastMessage`; insert notifications.

**Rendering** — `MessageMedia` picks `<img>`/`<video>`/`<audio>`/file-button by `messageType`; `MediaViewer` provides fullscreen navigation, zoom, download, and `PdfFrame` (fetch → blob → object URL → iframe, because browsers won't render PDFs from every origin in an iframe directly).

**Related:** [useAttachments.js](Frontend/src/hooks/useAttachments.js), [MediaPreview.jsx](Frontend/src/Components/Media/MediaPreview.jsx), [media.controller.js](Backend/Controller/media.controller.js)

---

### 7.20 In-conversation message search

**Frontend** ([ConversationSearch.jsx](Frontend/src/Components/Pages/Home_Components/ConversationSearch.jsx)): opened by the header search icon → 300ms debounce → `GET /messages/search/:id?q=` → results list (sender, text, time) → click → `dispatch(highlightMessage(id))` → `Messages` scrolls to center and flashes it for 2.2s.

**Backend:** `verifyJWT` → `searchLimiter` → visibility-filtered regex search, `isDeleted:false`, limit 50.

**Related:** [ConversationSearch.jsx](Frontend/src/Components/Pages/Home_Components/ConversationSearch.jsx), [conversation.controller.js](Backend/Controller/conversation.controller.js)

---

### 7.21 Starred messages

**Frontend:** header ★ or chat menu → `openModal({name:"starred"})` → `StarredModal` fetches `GET /chats/starred?conversationId?=` → lists items → click jumps (same chat → `highlightMessage`; other chat → `openChat/openGroup` with `messageId`).

**Backend:** builds `$or` of my per-conversation visibility filters, matches `starredBy: me`, limit 100, populate replies.

**Related:** [StarredModal.jsx](Frontend/src/Components/Chat_Features/StarredModal.jsx), [chat.controller.js](Backend/Controller/chat.controller.js)

---

### 7.22 Logout

**Frontend** ([useLogout.js](Frontend/src/hooks/useLogout.js)):
1. `POST /logout {refreshToken}` (or `/logout-all` when `everywhere:true`).
2. `clearSession()` (sessionStorage), then dispatch `removeUser, closeChat, clearUsers, clearNotifications, clearGroups, clearSettings, closeModal`.
3. `navigate("/login")`.
4. Unmounting `Session` runs `useRealtime` cleanup → `socket.disconnect()`.

**Backend:** deletes the refresh-token row (or all rows + `disconnectSockets(true)` for logout-all).

**Related:** [useLogout.js](Frontend/src/hooks/useLogout.js), [refreshToken.controller.js](Backend/Controller/refreshToken.controller.js)

---

### 7.23 Access-token refresh (silent)

**Frontend** ([axios.js](Frontend/src/Utilities/axios.js)): response interceptor sees `401` on a non-public endpoint without `_retry` → sets `_retry` → awaits a **single shared** `pendingRefresh` promise (`POST /refresh-token {refreshToken}`) → `saveTokens` → retries the original request. If refresh fails → `clearSession()` + hard redirect to `/login`.

**Backend:** hash-lookup → JWT verify → load user → `isRevoked` check → new access token.

**Note:** sockets do **not** auto-refresh; `useRealtime`'s `reconnect()` polls `GET /users/me` until the session works again, then reconnects (a fresh access token is picked up because `socket.js` reads `sessionStorage` on each connect attempt via the `auth` callback).

**Related:** [axios.js](Frontend/src/Utilities/axios.js), [refreshToken.controller.js](Backend/Controller/refreshToken.controller.js)

---

### 7.24 Theme switching

**Frontend:** [ThemeSwitcher.jsx](Frontend/src/Components/common/ThemeSwitcher.jsx) → `saveTheme(name)` writes `localStorage.theme` and sets `document.documentElement.dataset.theme` → CSS variables in [index.css](Frontend/src/index.css) (`:root` light block, `[data-theme="dark"]` dark block) repaint instantly. `initTheme()` at boot restores it and listens to `prefers-color-scheme` for `system` mode. No backend involvement.

---

## 8. AI Integrations – Special Deep Dive

### 8.1 Verification result: **no AI integration exists in this codebase**

**This section documents a negative finding.** The task assumed AI-related implementations were present; a systematic search found **none**.

**Searches performed (all repository files, excluding `node_modules`, `dist`, `package-lock.json`):**

| Search | Result |
|---|---|
| `openai \| gpt \| anthropic \| claude \| gemini \| llm \| prompt \| completion \| embedding \| vertex \| bedrock \| groq \| mistral \| llama` (case-insensitive) | **0 matches** |
| `api_key / api-key` | Only `CLOUDINARY_API_KEY` (image hosting, not AI) |
| Any `.env` variable resembling an AI provider key | **None** (only Cloudinary + DBByte S3 credentials) |
| Any package in `Backend/package.json` / `Frontend/package.json` from an AI vendor | **None** |
| Any route/controller/service containing AI request construction | **None** |

**Conclusion:** the "AI-assisted coding" you used during development was an *authoring* aid (a tool wrote parts of this code), not a *feature* of the application. There is no AI request, no prompt construction, no AI provider SDK, no AI route, and no AI-stored data.

### 8.2 What *looks* like "smart" behavior but is plain code

So you don't go hunting for phantom AI, these features are deterministic algorithms:

| Feature you might mistake for AI | Actual implementation |
|---|---|
| `@mention` detection in group messages | `findMentions()` in [deliver.js](Backend/Sockets/deliver.js) — plain string `indexOf("@username")` with a word-boundary check |
| Link detection in messages | `tokenizeText()` in [linkify.js](Frontend/src/Utilities/linkify.js) — regex over a hardcoded TLD list |
| Mention autocomplete in the composer | Regex `/(?:^|\s)@([^@\n]*)$/` + `startsWith` filter in [input.jsx](Frontend/src/Components/Pages/Home_Components/input.jsx) |
| "Smart" notification silencing | `isSilenced()` in [notificationRules.js](Frontend/src/Utilities/notificationRules.js) — a preference/mute lookup table |
| Avatar color "personalization" | `getColor()` hash of the username in [Avatar.jsx](Frontend/src/Components/common/Avatar.jsx) |
| Search ranking | `escapeRegex` + Mongo `$regex` + a sort by last-message time in `getAllUsers` |

### 8.3 Isolated vs. coupled code (general observation)

Since there is no AI code, the relevant observation is about **where intelligence-like coupling exists**:

- **Tightly coupled:** `useRealtime.js` is the single integration point for *all* realtime + bootstrap logic (213 lines, ~20 handlers). Any future feature — AI-generated replies included — would likely be added there, which is where complexity concentrates.
- **Well isolated:** storage ([Backend/storage](Backend/storage)), notifications, and settings each sit behind small modules with single responsibilities — good seams for extension.
- **Reusable abstractions available for future work:** `asyncHandler` + `ApiError`/`ApiResponse` (backend), the `MODALS` registry (frontend), `ENDPOINTS` map, and the `handle(event, handler)` socket wrapper with built-in rate limiting and ack handling.

**No recommendations are made here** — this section only states what exists.

---

## 9. File Upload and Storage Architecture

### 9.1 The journey of a file

```mermaid
flowchart TD
    A[User selects / drops / pastes file] --> B[useAttachments.validateFile<br/>MIME ∈ ACCEPTED_MEDIA, ≤25MB, ≤10 files]
    B --> C[MediaPreview overlay<br/>caption + review]
    C --> D["POST /api/messages/media/:id (multipart)"]
    D --> E[uploadLimiter]
    E --> F["mediaUpload.single('file')<br/>multer diskStorage → Backend/uploads/media/&lt;uuid&gt;&lt;ext&gt;"]
    F --> G[verifyFileSignature<br/>magic-byte check]
    G --> H[sendMediaMessage controller]
    H --> I{storeFile in Utilities/storage.js}
    I -->|1| J["persistUpload → S3 PutObject<br/>(DBByte / S3 / R2 / B2 if configured)"]
    J -->|success| K[URL returned<br/>local temp deleted]
    J -->|fail| L{Cloudinary configured?}
    L -->|yes| M["uploadOnCloudinary → secure_url"]
    M -->|success| K
    M -->|fail| N[keep local file → /uploads/media/uuid.ext]
    L -->|no| N
    K --> O[Message.media = URL]
    N --> O
    O --> P[deliverMessage → broadcast receiveMessage]
    P --> Q[Recipient renders via mediaUrl]
```

### 9.2 The hybrid chain (the single most intricate subsystem)

**Orchestrator:** [Backend/Utilities/storage.js](Backend/Utilities/storage.js)

- `storeFile(file, cloudinaryOptions)`:
  1. If `isStorageConfigured()` → `persistUpload(file, options)` (reads the temp file, `buildObjectKey` → `uploads/<folder>/<uuid><ext>`, `uploadFile` = S3 `PutObject`, then deletes the local temp **only after success**).
  2. On failure → log + try Cloudinary (`uploadOnCloudinary`, `resource_type:"auto"`, `folder:"chat-app"`; deletes local temp only on success).
  3. If both failed and the temp file still exists → return `/uploads/media/<filename>` (**the file stays served from local disk; the request does not fail**).
  4. If even that's impossible → `ApiError(502)`.
- `removeStoredFile(url)` uses `classifyReference()` to decide *where* the file lives:
  - starts with `/uploads/media/` → delete from local `MEDIA_DIR`
  - starts with `/uploads/files/` or the configured CDN base → S3 `DeleteObject`
  - anything else → treat as a Cloudinary URL and `destroy` by parsed public id
  - S3 delete failures are only logged (the DB reference is already gone).

**Provider config:** [storage/config/storageClient.js](Backend/storage/config/storageClient.js) reads `STORAGE_PROVIDER` (`dbbyte|s3|r2|b2`), picks a credential prefix (`DBBYTE_`, `AWS_`, `R2_`, `B2_`, falling back to generic `STORAGE_*`), warns loudly at boot if incomplete, and lazily builds one cached `S3Client` (with `forcePathStyle` when a custom endpoint is set).

**Delivery modes:** `STORAGE_DELIVERY=proxy` (default) → URLs are `/uploads/files/<key>` served by [files.routes.js](Backend/storage/routes/files.routes.js) with Range/ETag support (video scrubbing); `cdn` → URLs are `<CDN_BASE>/<key>`.

### 9.3 Which frontend components upload what

| UI | Endpoint | Field name | Limit |
|---|---|---|---|
| Signup avatar | `POST /users/register` | `file` | 5MB, images only |
| Profile avatar | `POST /users/update-profile` | `file` | 5MB, images only |
| Group picture (create) | `POST /groups` | `file` | 5MB, images only |
| Group picture (edit) | `PATCH /groups/:id` | `file` | 5MB, images only |
| Chat wallpaper | `POST /chats/:id/wallpaper` | `file` | 5MB, images only |
| Chat media | `POST /messages/media/:id` | `file` | 25MB, 16 MIME types |

Frontend-side validation mirrors the backend in [Frontend/src/constants/limits.js](Frontend/src/constants/limits.js) (`MAX_AVATAR_BYTES`, `MAX_MEDIA_BYTES`, `ACCEPTED_MEDIA`) — but the backend re-validates everything regardless.

### 9.4 Rendering and URL resolution

`mediaUrl(media)` in [Frontend/src/Utilities/media.js](Frontend/src/Utilities/media.js): values starting with `/` are prefixed with `SOCKET_URL` (the API origin); absolute URLs (Cloudinary/CDN) pass through unchanged. This is how one codebase serves local, S3-proxy, CDN, and Cloudinary files.

### 9.5 File deletion paths

| Trigger | Function |
|---|---|
| Validation failure after upload | `removeFile(req.file.path)` (register, updateProfile, createGroup, updateGroup, sendMediaMessage, FileSignature mismatch) |
| Avatar/group image replaced | `removeStoredFile(previousUrl)` |
| Message deleted (everyone) / expired / group destroyed | `releaseMedia(url, exceptId)` — deletes only if no other message references the same URL (forwards share one file) |
| Wallpaper replaced | `removeStoredFile(previousWallpaper)` inside `saveSetting` |

---

## 10. Authentication, Authorization and Security

### 10.1 Mechanism summary

| Concern | Implementation |
|---|---|
| Password storage | bcrypt (cost 10) via `userSchema.pre('save')`; `comparePassword` uses `bcrypt.compareSync` |
| Access token | JWT, `JWT_SECRET`, **15 minutes**, payload `{id, username, email}` |
| Refresh token | JWT, `JWT_REFRESH_SECRET`, **30 days**, unique `jwtid`, stored **only as sha256 hash** in `refreshToken` collection with a MongoDB TTL index |
| Token storage (client) | `sessionStorage` (not cookies, not localStorage) — cleared on tab close |
| Transport | `Authorization: Bearer <access>` for REST; `handshake.auth.token` for Socket.IO |
| Rotation | Refresh issues a **new access token**; the refresh token itself is only replaced at login (it is *revocable* but not rotated per use) |
| Global revocation | `user.sessionsValidAfter` timestamp; `isRevoked(decoded, user)` rejects any token issued before it — used by `verifyJWT`, the socket middleware, and refresh |
| Per-device revocation | `POST /logout` deletes one refresh record |
| Logout everywhere | `POST /logout-all` → `revokeSessions` (timestamp + delete all tokens + `disconnectSockets(true)`) |
| Password change | Same as logout-everywhere, then issues fresh tokens to the current session |

### 10.2 Authorization model

- **REST:** every non-auth route runs `verifyJWT`; group/chat routes additionally run `requireMemberConversation` (403 "You are not part of this conversation"), `requireGroup`, `requireAdmin` (403), or `canEditGroup`.
- **Socket:** the handshake middleware attaches `socket.user`; every message handler re-checks membership (`findMemberConversation`), block state, and ownership (edit/delete-for-everyone require `sender: userId`).
- **Field-level:** `serializeGroup` only returns `inviteCode` to users who may edit; `joinRequests` only to admins; `toClientMessage` strips `deletedFor` and converts `starredBy` → boolean.

### 10.3 What happens on an unauthenticated/unauthorized request

```mermaid
flowchart LR
    A[Request without token] --> B[verifyJWT throws ApiError 401]
    B --> C[asyncHandler catches → next error]
    C --> D[errorMiddleware]
    D --> E["401 {success:false, message:'Unauthorized request - No token'}"]
    F[Socket connect without token] --> G[io.use next Error]
    G --> H[client receives connect_error]
    H --> I[useRealtime reconnect loop polls /users/me every 2s]
```

- Missing/expired/invalid access token → **401**.
- Revoked session → **401** ("Session expired, please log in again") / **403** on refresh.
- Not a conversation member → **403**.
- Non-admin group action → **403**.
- Rate limited → **429** (express-rate-limit default) with `{success:false,message}`.
- Frontend: axios interceptor tries a silent refresh on 401; if that fails → `clearSession()` + redirect to `/login`.

### 10.4 Request validation

- **No schema-validation library** (no Joi/Zod/express-validator). Validation is hand-rolled in [Utilities/validators.js](Backend/Utilities/validators.js): `assertUsername` (regex `^[\w.\- ]{3,30}$`), `assertEmail` (length ≤254 + pattern), `assertPassword` (6–72), `isObjectId`, `isValidText` (non-empty, ≤65536), `escapeRegex`.
- Controllers additionally whitelist fields (e.g., `WALLPAPERS`, `TIMERS`, `PREFS`, `editPermission`) — unknown keys are ignored.
- **`sanitizeInput`** strips Mongo operators (`$...`) and dot-notation keys from body/query (NoSQL-injection defense).

### 10.5 CORS

[config/origins.js](Backend/config/origins.js): allow-list = `http://localhost:5173` + each URL in `FRONTEND_URL`/`CLIENT_URL`. `credentials: true`. Requests **without** an `Origin` header are allowed (curl, server-to-server, health checks). Socket.IO uses the same `allowedOrigins` list.

### 10.6 Rate limiting & abuse controls

Five limiters (see [§4.3](#43-middleware-6-files)) plus a **per-socket** limiter: 30 events / 10 seconds per connected socket (`createSocketLimiter(30, 10000)`), returning `{error:"You are sending too fast..."}` as the ack.

### 10.7 Security headers & HTTP hardening

- `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` (camera/mic/geo off), `X-Frame-Options: DENY` (except `/uploads/`), `Cache-Control: no-store` (except `/uploads/`), HSTS in production.
- `app.disable("x-powered-by")`, `app.set("trust proxy", 1)` (required for correct rate-limit IPs behind a proxy).
- `express.json({limit:"1mb"})`.
- Nginx adds its own header set in production ([Frontend/nginx.conf](Frontend/nginx.conf)).

### 10.8 Upload security

Three independent layers: MIME allow-list in the multer `fileFilter` → **magic-byte signature verification** → server-generated filenames (UUID) + server-generated object keys (`buildObjectKey` never trusts user paths; `isManagedKey` rejects `..`, `\`, absolute paths).

### 10.9 Secrets

- `Backend/.env` is git-ignored and docker-ignored (`Backend/.dockerignore` excludes `.env`, `.env.*`).
- Docker compose injects secrets via `env_file: ./Backend/.env`.
- No secret appears in any client bundle (the frontend only knows `VITE_API_URL`).
- This document contains **no** secret values.

### 10.10 Not implemented (explicitly)

- No CSRF tokens (Bearer-header auth makes CSRF largely irrelevant).
- No cookie-based auth despite `withCredentials:true` on the axios instance (harmless but unused).
- No account lockout beyond rate limiting; no email verification; no password reset flow; no 2FA.

---

## 11. SEO – Dedicated Section

SEO here is a **three-layer system**: static HTML (crawler-first), a build-time transform, and a runtime per-route updater.

### 11.1 Layer 1 — Static tags in [Frontend/index.html](Frontend/index.html)

| Tag group | Contents |
|---|---|
| Primary | `<title>`, `meta description`, `meta keywords`, `meta author/creator/publisher` |
| Robots | `meta robots` = `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1`; `meta googlebot` |
| Canonical | `<link rel="canonical" href="https://chat-karo-v1.netlify.app/">` |
| App/PWA | `theme-color`, `color-scheme`, `application-name`, Apple meta tags, `manifest.json`, `logo.svg` icons |
| Open Graph | `og:type/site_name/title/description/url/image/image:alt/locale`, `profile:username` |
| Twitter | `twitter:card` (`summary_large_image`), title, description, image, `twitter:creator` |
| Author identity | three `<link rel="me">` (site, GitHub, LinkedIn) |
| Structured data | `<script type="application/ld+json" src="/structured-data.json">` (source: [Frontend/public/structured-data.json](Frontend/public/structured-data.json)) |
| Noscript | Full fallback content with H1, description, contact details, and login/signup links for crawlers/users without JS |

### 11.2 Layer 2 — Build-time JSON-LD inlining

[Frontend/vite.config.js](Frontend/vite.config.js) defines a custom Vite plugin `inlineStructuredData()`:
- Reads `src/seo/structured-data.json`, `JSON.parse`s it (validating it), and replaces the external `<script src>` tag with an **inline** `<script type="application/ld+json">…</script>`.
- Rationale (in the code comment): Google always receives structured data in the built HTML.

### 11.3 Layer 3 — Runtime per-route SEO

- [Frontend/src/seo/config.js](Frontend/src/seo/config.js): `SITE_NAME`, `SITE_URL`, `DEFAULT_TITLE`, `DEFAULT_DESCRIPTION`, `KEYWORDS`, and `SEO_ROUTES` — an array of `{match(path), title, description}` for `/login`, `/signup`, `/join/*`, `/update-profile`, `/`.
- [App.jsx](Frontend/src/App.jsx) `useEffect` on `location.pathname` → finds the matching route → `applySeo({title, description, path})`.
- [Frontend/src/Utilities/seo.js](Frontend/src/Utilities/seo.js) `applySeo`: sets `document.title` (appends `| Chat Karo` unless the title already contains "Chat Karo"/"Saurabh"), updates `meta description`, `meta keywords`, `og:title/description/url`, `twitter:title/description`, and upserts `link[rel=canonical]` to `SITE_URL + path`.
- [Frontend/src/seo/injectStructuredData.js](Frontend/src/seo/injectStructuredData.js): runs at boot; injects JSON-LD **only if no ld+json script exists** (avoids duplicates with the build-inlined copy).

### 11.4 Static crawler files ([Frontend/public](Frontend/public))

| File | Purpose |
|---|---|
| `robots.txt` | `User-agent: * / Allow: /` + `Sitemap:` line |
| `sitemap.xml` | 3 URLs (`/`, `/login`, `/signup`) with `lastmod`, `changefreq`, `priority`, `hreflang` alternates |
| `structured-data.json` | Rich `@graph`: `WebApplication`, `Person`, `ProfilePage`, `WebSite`, `Organization`, `SoftwareSourceCode`, `ItemList` (7 nodes) |
| `manifest.json` | PWA manifest: name, icons, shortcuts, theme/background colors |
| `googlea90f3b917f62a761.html` | Google Search Console verification |
| `_headers` | Netlify-style security + cache headers (assets 1y immutable, robots/sitemap/manifest 1h) |
| `_redirects` | `/* /index.html 200` — SPA fallback for Netlify |

### 11.5 Server-side rendering / prerendering

**Not implemented.** This is a pure client-rendered SPA. Consequences:
- The static `index.html` meta is what crawlers see first; the runtime `applySeo` only helps crawlers that execute JS (Googlebot does; others may not).
- All routes serve the same HTML (Nginx `try_files … /index.html`), so `/login` and `/signup` rely on runtime meta updates — **the canonical for non-`/` routes is set dynamically**, not in the static file.

### 11.6 How SEO interacts with the frontend architecture

- `ProtectedRoute` redirects unauthenticated users to `/login`, so a crawler without tokens always lands on the public auth pages (which have their own SEO entries).
- The lazy-loaded `Home` is irrelevant to crawlers (behind auth) — SEO effort is concentrated correctly on the public routes.
- `document.title` is *also* overwritten by `useRealtime`'s unread counter (`(3) Chat Karo`) — when a user has unread messages the SEO title is replaced for that session (client-only; crawlers have no session). **Observation only.**

---

## 12. Docker and Deployment – Dedicated Section

### 12.1 Files involved

| File | Purpose |
|---|---|
| [Frontend/Dockerfile](Frontend/Dockerfile) | 4 stages: `deps` → `dev` \| `build` → `production` (nginx) |
| [Frontend/nginx.conf](Frontend/nginx.conf) | Template using `${PORT}` (envsubst via nginx image) |
| [Backend/Dockerfile](Backend/Dockerfile) | 3 stages: `base` → `dev` → `production` |
| [docker-compose.yml](docker-compose.yml) | Production: frontend + backend + mongo |
| [docker-compose.dev.yml](docker-compose.dev.yml) | Development: bind mounts + nodemon/vite + host-published mongo |

### 12.2 Frontend image

```mermaid
flowchart LR
    subgraph deps [stage: deps - node:22-alpine]
        A1[copy package*.json] --> A2[npm ci]
    end
    subgraph dev [stage: dev]
        B1[deps] --> B2[copy . .] --> B3["npm run dev --host 0.0.0.0 --port 5173"]
    end
    subgraph build [stage: build]
        C1[deps] --> C2["ARG VITE_API_URL"] --> C3[npm run build → dist/]
    end
    subgraph prod [stage: production - nginx:alpine]
        D1["copy dist → /usr/share/nginx/html"] --> D2["copy nginx.conf → templates/default.conf.template"] --> D3["nginx -g 'daemon off;'"]
    end
    deps --> dev
    deps --> build --> prod
```

- `VITE_API_URL` is a **build argument**: Vite bakes it into the JS bundle at build time (`import.meta.env.VITE_API_URL`), so it must be correct for the target environment *before* `npm run build`.
- Production exposes port **10000** (healthcheck on `/`), but compose maps **`3000:80`** and sets `PORT=80` — the `PORT` env var makes nginx listen on 80 inside the container.

### 12.3 Backend image

- `base`: `node:22-alpine`, `WORKDIR /app`, `HOST=0.0.0.0`, copies only `package*.json` (layer caching).
- `dev`: `npm ci` + full copy + `npx nodemon -L server.js` (polling mode for mounted volumes).
- `production`: `npm ci --omit=dev`, full copy, creates `/app/uploads/media`, **`USER node`** (non-root), `EXPOSE 10000`, `ENV PORT=10000`, healthcheck on `/api/health`, `CMD ["node","server.js"]`. Compose overrides `PORT=5000`.

### 12.4 Production compose ([docker-compose.yml](docker-compose.yml))

```mermaid
flowchart TB
    subgraph host [Host machine]
        direction LR
        NG["frontend container<br/>nginx:alpine<br/>host 3000 → 80"]
        BE["backend container<br/>node:22-alpine<br/>host 5000 → 5000"]
        MO["mongo container<br/>mongo:7<br/>internal only"]
    end
    NG -->|"VITE_API_URL (baked at build)"| BE
    BE -->|"MONGO_URI=mongodb://mongo:27017/chatapp"| MO
    NG -->|"depends_on: service_healthy"| BE
    BE -->|"depends_on: service_healthy"| MO
    VOL1[(uploads_data → /app/uploads)]
    VOL2[(mongo_data → /data/db)]
    BE --- VOL1
    MO --- VOL2
```

Key details:
- **Frontend waits for a healthy backend** (`condition: service_healthy`), backend waits for a healthy mongo (`mongosh ping`).
- Backend healthcheck: `wget -qO- http://127.0.0.1:5000/api/health`, 10s interval, 20s start period.
- `env_file: ./Backend/.env` brings secrets; `environment:` then **overrides** `MONGO_URI` (container DNS name `mongo`), `FRONTEND_URL`/`CLIENT_URL` (for CORS), `NODE_ENV=production`, `PORT`, `HOST`.
- `uploads_data` named volume preserves local-fallback uploads across restarts.
- Hardening: `init: true`, `no-new-privileges:true`, `restart: unless-stopped` on all three.
- Frontend container gets `VITE_API_URL` as a **build arg** (`${VITE_API_URL:-http://localhost:5000}`) — for a real deployment you must set `VITE_API_URL=https://your-backend.example` before `docker compose build`.

### 12.5 Dev compose ([docker-compose.dev.yml](docker-compose.dev.yml))

- Both app containers bind-mount source (`./Frontend:/app`, `./Backend:/app`) with an anonymous `/app/node_modules` volume so host modules never shadow container modules.
- `CHOKIDAR_USEPOLLING=true` enables file-change detection inside containers.
- Frontend `3000:5173` (Vite), backend `5000:5000`, **mongo published to `127.0.0.1:27017`** so host tools can inspect it.
- Backend runs `nodemon -L`, frontend runs `npm run dev`.

### 12.6 What happens on build / start

**Build:** `docker compose up --build` → for each service, Docker walks the stage graph; `npm ci` layers cache unless `package.json`/`package-lock.json` change; the frontend's `build` stage runs `vite build` (baking `VITE_API_URL` and inlining JSON-LD); the backend's `production` stage prunes dev deps and chowns `uploads`.

**Start:** mongo becomes healthy → backend starts, `waitForDatabase` connects (compose already guarantees order, the retry is belt-and-braces), listens on 5000, starts the expiry sweeper → frontend nginx starts on 80 → user hits `http://localhost:3000`.

**Frontend→backend communication at runtime:** the browser calls `VITE_API_URL` (absolute URL baked into the bundle) for REST and the same origin for Socket.IO. The containers do not talk to each other directly for user traffic — **the browser does**.

**Production configuration files:** `docker-compose.yml`, both `Dockerfile`s, `Frontend/nginx.conf`, `Backend/.env`, and the `VITE_API_URL`/`FRONTEND_URL` variables.

### 12.7 Non-Docker deployment (as documented in README)

- Frontend: Abasthan (Nginx container), also referenced Netlify (`_redirects`, `_headers`).
- Backend: Abasthan + Docker Hub image `saurabhsharmaeasyskill01/chat-karo-backend`.
- Database: MongoDB Atlas (`MONGO_URI`).
- Object storage: DBByte S3-compatible with Cloudinary fallback.

---

## 13. Environment Variables and Configuration

> **No secret values are shown.** Placeholders only.

### 13.1 Backend (`.env` / `.env.example`)

| Variable | Used In | Purpose | Required? | Example Format |
|---|---|---|---|---|
| `PORT` | [config/env.js](Backend/config/env.js), [server.js](Backend/server.js), Dockerfiles | HTTP listen port | No (default `0` → random) | `5000` |
| `HOST` | config/env.js, server.js | Bind address | No (`0.0.0.0`) | `0.0.0.0` |
| `MONGO_URI` | config/env.js, Utilities/DatabaseConnection.js | MongoDB connection string | **Yes** (boot fails without it) | `mongodb+srv://<user>:<pass>@cluster.../chat` |
| `JWT_SECRET` | config/env.js, Sockets/index.js, Middleware/Auth.middleware.js, Utilities/tokens.js | Access-token signing key | **Yes** (boot fails without it) | `some-long-random-string` |
| `JWT_REFRESH_SECRET` | config/env.js, Utilities/tokens.js | Refresh-token signing key | **Yes** (boot fails without it) | `another-long-random-string` |
| `FRONTEND_URL` | config/env.js → config/origins.js | Allowed CORS origin (prod) | No (falls back to `CLIENT_URL`, then empty) | `https://example.com` |
| `CLIENT_URL` | config/env.js (legacy alias) | Same as `FRONTEND_URL` | No | `http://localhost:5173` |
| `KEEP_ALIVE_INTERVAL_MS` | config/env.js, server.js | Self-ping interval; `0` = off | No (default `0`) | `0` or `300000` |
| `NODE_ENV` | config/env.js, Middleware/Security.middleware.js | Enables HSTS in production | No (`development`) | `production` |
| `CLOUDINARY_CLOUD_NAME` | config/env.js → Utilities/Cloudinary.js | Cloudinary fallback uploads | Only if Cloudinary used | `your-cloud-name` |
| `CLOUDINARY_API_KEY` | config/env.js → Utilities/Cloudinary.js | Cloudinary API key | Only if Cloudinary used | `000000000000000` |
| `CLOUDINARY_API_SECRET` | config/env.js → Utilities/Cloudinary.js | Cloudinary API secret | Only if Cloudinary used | `your-api-secret` |
| `STORAGE_PROVIDER` | storage/config/storageClient.js | `dbbyte` \| `s3` \| `r2` \| `b2`; empty = local disk | No (empty → local `uploads/`) | `dbbyte` |
| `DBBYTE_ENDPOINT` | storageClient.js (prefix `DBBYTE_`) | S3-compatible endpoint URL | If provider set | `https://s3.example.com` |
| `DBBYTE_REGION` | storageClient.js | Bucket region | No (default `us-east-1`) | `us-east-1` |
| `DBBYTE_BUCKET` | storageClient.js | Bucket name | If provider set | `chat-karo-media` |
| `DBBYTE_ACCESS_KEY_ID` | storageClient.js | Access key | If provider set | `your-access-key` |
| `DBBYTE_SECRET_ACCESS_KEY` | storageClient.js | Secret key | If provider set | `your-secret-key` |
| `DBBYTE_CDN_BASE` | storageClient.js | Public CDN base for served files | No (empty → proxy delivery) | `https://cdn.example.com` |
| `STORAGE_DELIVERY` | storageClient.js | `cdn` \| `proxy`; default auto-detects | No | `cdn` |

**Alternate prefixes:** when `STORAGE_PROVIDER=s3|r2|b2`, the same six names are read as `AWS_*`, `R2_*`, or `B2_*` instead of `DBBYTE_*` (see [storageClient.js](Backend/storage/config/storageClient.js)); generic `STORAGE_*` names are a final fallback.

**Boot-time validation:** [config/env.js](Backend/config/env.js) throws at require-time if `MONGO_URI`, `JWT_SECRET`, or `JWT_REFRESH_SECRET` are missing — the process exits before listening.

### 13.2 Frontend (`.env` / `.env.example`)

| Variable | Used In | Purpose | Required? | Example Format |
|---|---|---|---|---|
| `VITE_API_URL` | [constants/api.js](Frontend/src/constants/api.js) | Base URL for Axios + Socket.IO | No (default `http://localhost:5000`) | `https://api.example.com` |
| `DEVELOPER` | — | **Unused** — defined in `.env` but never read in `src/` | No | — |

Only `VITE_`-prefixed variables are exposed to the browser bundle; `DEVELOPER` is never referenced (verified by grep over `Frontend/src`).

### 13.3 Configuration files (not env vars)

| File | Role |
|---|---|
| [Backend/config/env.js](Backend/config/env.js) | Loads `dotenv`, parses numbers, validates required vars |
| [Backend/config/origins.js](Backend/config/origins.js) | CORS allow-list built from `FRONTEND_URL`/`CLIENT_URL` |
| [Backend/config/limits.js](Backend/config/limits.js) | Body/message size and pagination caps |
| [Backend/config/avatar.js](Backend/config/avatar.js) | Avatar upload limits/defaults |
| [Frontend/src/constants/api.js](Frontend/src/constants/api.js) | `API_URL`, `SOCKET_URL`, full `ENDPOINTS` map |
| [Frontend/vite.config.js](Frontend/vite.config.js) | Dev proxy, build config, PWA-ish assets |

---

## 14. Package Dependencies and Libraries

### 14.1 Backend — `Backend/package.json` (CommonJS, `node server.js`)

**Runtime dependencies (13):**

| Package | Version | Purpose in this project | Primary usage sites |
|---|---|---|---|
| `express` | ^4.19.2 | HTTP server, routing, middleware pipeline | [app.js](Backend/app.js), all files in [routes/](Backend/routes) |
| `mongoose` | ^8.3.2 | MongoDB ODM — schemas, queries, validation | all 7 files in [models](Backend/models), [DatabaseConnection.js](Backend/Utilities/DatabaseConnection.js), controllers |
| `socket.io` | ^4.8.1 | Real-time WebSocket server | [server.js](Backend/server.js), [Sockets/](Backend/Sockets) |
| `jsonwebtoken` | ^9.0.3 | Sign/verify JWT access + refresh tokens | [Auth.middleware.js](Backend/Middleware/Auth.middleware.js), [Sockets/index.js](Backend/Sockets/index.js), [tokens.js](Backend/Utilities/tokens.js), [userSchema.models.js](Backend/models/userSchema.models.js) |
| `bcryptjs` | ^2.4.3 | Password hashing (pre-save hook) | [userSchema.models.js](Backend/models/userSchema.models.js), [Scripts/seed.js](Backend/Scripts/seed.js) |
| `multer` | ^1.4.5-lts.1 | Multipart file upload (avatars, media, wallpapers, group images) | [MediaUpload.middleware.js](Backend/Middleware/MediaUpload.middleware.js), [storage/middleware/storageUpload.js](Backend/storage/middleware/storageUpload.js) |
| `cors` | ^2.8.5 | Cross-origin policy | [app.js](Backend/app.js) + [config/origins.js](Backend/config/origins.js) |
| `express-rate-limit` | ^8.7.0 | 5 limiters (api/auth/refresh/search/upload) | [RateLimit.middleware.js](Backend/Middleware/RateLimit.middleware.js) |
| `dotenv` | ^16.6.1 | Load `.env` into `process.env` | [config/env.js](Backend/config/env.js), [storage/config/storageClient.js](Backend/storage/config/storageClient.js) |
| `cloudinary` | ^2.9.0 | Fallback image upload/transform service | [Utilities/Cloudinary.js](Backend/Utilities/Cloudinary.js) |
| `@aws-sdk/client-s3` | ^3.1193.0 | S3-compatible object storage (DBByte/R2/B2/S3) | [storageClient.js](Backend/storage/config/storageClient.js), [storageService.js](Backend/storage/services/storageService.js) |
| `@aws-sdk/s3-request-presigner` | ^3.1193.0 | Pre-signed GET/PUT URLs for direct browser access | [storageService.js](Backend/storage/services/storageService.js) |

**Dev dependencies (1):** `nodemon` ^3.1.11 — `npm run dev` auto-restart.

**Scripts:** `start` (node), `dev` (nodemon), `seed`, `seed:extras`.

### 14.2 Frontend — `Frontend/package.json` (ESM, Vite)

**Runtime dependencies (8):**

| Package | Version | Purpose | Primary usage sites |
|---|---|---|---|
| `react` | ^19.2.0 | UI library (React 19) | all `.jsx` components |
| `react-dom` | ^19.2.0 | DOM renderer | [main.jsx](Frontend/src/main.jsx) |
| `react-router-dom` | ^7.13.0 | Client-side routing (v7 data router APIs) | [main.jsx](Frontend/src/main.jsx), [App.jsx](Frontend/src/App.jsx), auth components, [useOpenChat.js](Frontend/src/hooks/useOpenChat.js) |
| `@reduxjs/toolkit` | ^2.11.2 | `createSlice`/`configureStore` for 7 slices | [store/](Frontend/src/store) |
| `react-redux` | ^9.2.0 | `useSelector`/`useDispatch` bindings | nearly every component + 5 hooks |
| `axios` | ^1.13.5 | HTTP client with interceptors (auth refresh) | [Utilities/axios.js](Frontend/src/Utilities/axios.js) |
| `socket.io-client` | ^4.8.3 | Socket.IO browser client | [socket.js](Frontend/src/socket.js), [useRealtime.js](Frontend/src/hooks/useRealtime.js) |
| `@tanstack/react-virtual` | ^3.13.18 | Windowed rendering of long message/sidebar lists | [Messages.jsx](Frontend/src/Components/Pages/Home_Components/Messages.jsx), [Sidebar.jsx](Frontend/src/Components/Pages/Home_Components/Sidebar.jsx) |

**Dev dependencies (8):** `vite` ^7.3.1, `@vitejs/plugin-react` ^5.1.1, `eslint` ^9 + `@eslint/js`, `eslint-plugin-react-hooks` ^7, `eslint-plugin-react-refresh` ^0.4, `globals`, `@types/react`, `@types/react-dom` (types only for editor tooling; code is `.jsx`, not TypeScript).

**Scripts:** `dev`/`start` (vite), `build`, `preview`, `lint` (`eslint .`).

### 14.3 Notable absences

- No test framework (Jest/Vitest/Supertest) anywhere — **there are zero automated tests**.
- No TypeScript, no Prettier, no Husky/lint-staged.
- No Redis — Socket.IO uses the default in-memory adapter (single-node only).
- No `axios` interceptors library (e.g. `axios-auth-refresh`) — refresh logic is hand-rolled in [Utilities/axios.js](Frontend/src/Utilities/axios.js).

---

## 15. Complete Import and Function Dependency Mapping

### 15.1 Backend module dependency graph (who requires whom)

```mermaid
graph TD
    server["server.js"] --> app["app.js"]
    server --> env["config/env.js"]
    server --> db["Utilities/DatabaseConnection.js"]
    server --> origins["config/origins.js"]
    server --> sockets["Sockets/index.js"]
    server --> expiry["Sockets/expiry.js"]

    app --> security["Middleware/Security.middleware.js"]
    app --> corsMW["cors"]
    app --> mediaMw["Middleware/MediaUpload.middleware.js"]
    app --> ratelimit["Middleware/RateLimit.middleware.js"]
    app --> errMw["Middleware/Error.middleware.js"]
    app --> filesRoutes["storage/routes/files.routes.js"]
    app --> rUsers["routes/users.js"]
    app --> rMsg["routes/messages.js"]
    app --> rGrp["routes/groups.js"]
    app --> rChat["routes/chats.js"]
    app --> rRefresh["routes/refreshToken.routes.js"]

    rUsers --> authMw["Middleware/Auth.middleware.js"]
    rUsers --> sigMw["Middleware/FileSignature.middleware.js"]
    rMsg --> authMw
    rGrp --> groupCtl["Controller/group.controller.js"]
    rChat --> chatCtl["Controller/chat.controller.js"]

    authMw --> tokens["Utilities/tokens.js"]
    authMw --> sessions["Utilities/sessions.js"]
    authMw --> env

    sockets --> msgSock["Sockets/message.socket.js"]
    sockets --> userSock["Sockets/user.socket.js"]
    msgSock --> deliver["Sockets/deliver.js"]
    msgSock --> guard["Sockets/guard.js"]
    msgSock --> chatUtil["Utilities/chat.js"]
    msgSock --> blocks["Utilities/blocks.js"]
    msgSock --> membership["Utilities/membership.js"]
    userSock --> receipts["Sockets/receipts.js"]

    deliver --> notificationModel["models/notificationSchema.model.js"]
    expiry --> deliver

    storageSvc["storage/services/storageService.js"] --> storageCfg["storage/config/storageClient.js"]
    storageSvc --> aws["@aws-sdk/client-s3"]
    storageCfg --> awsSdk["AWS SDK S3Client"]

    asyncH["Utilities/AsyncHandler.js"] -. wraps .-> controllers
    apiErr["Utilities/ApiError.js"] -. thrown by .-> controllers
    errMw -. translates .-> apiErr
```

### 15.2 Frontend import hubs (most-imported internal modules)

| Module | Imported by (count, approx.) | Role |
|---|---|---|
| [store/…slices.js](Frontend/src/store) via `react-redux` | ~30 components/hooks | Single source of truth |
| [constants/api.js](Frontend/src/constants/api.js) | all API-calling hooks/components | Endpoint URLs |
| [Utilities/axios.js](Frontend/src/Utilities/axios.js) | every data hook | Auth-aware HTTP |
| [socket.js](Frontend/src/socket.js) | [useRealtime.js](Frontend/src/hooks/useRealtime.js), [input.jsx](Frontend/src/Components/Pages/Home_Components/input.jsx), [useSendMessage.js](Frontend/src/hooks/useSendMessage.js) | Shared socket instance |
| [common/Icons.jsx](Frontend/src/Components/common/Icons.jsx) | most components | Icon set |
| [Utilities/format.js](Frontend/src/Utilities/format.js) | chat UI | Timestamps, sizes |

### 15.3 The five frontend hooks (orchestration layer)

| Hook | Responsibility | Key callees |
|---|---|---|
| [useRealtime.js](Frontend/src/hooks/useRealtime.js) | **The realtime brain** — registers all 20+ socket listeners, reconnect loop, bootstrap REST loads, desktop notifications, document title | `socket.on`, `axios`, 7 Redux slices |
| [useSendMessage.js](Frontend/src/hooks/useSendMessage.js) | Optimistic send + media upload path | `socket.emit("sendMessage")`, `ENDPOINTS.MESSAGES.MEDIA` |
| [useOpenChat.js](Frontend/src/hooks/useOpenChat.js) | Open conversation, mark-read, navigate | `chatSlice`, `notificationSlice`, router |
| [useAttachments.js](Frontend/src/hooks/useAttachments.js) | File pick/validate/preview pipeline | `limits.js`, `media.js` |
| [useLogout.js](Frontend/src/hooks/useLogout.js) | Token teardown + navigation | `session.js`, `userSlice`, router |

### 15.4 Redux slice map

| Slice | State shape highlights | Fed by |
|---|---|---|
| [userSlice.js](Frontend/src/store/userSlice.js) | current user, tokens | login/register/profile forms |
| [usersSlice.js](Frontend/src/store/usersSlice.js) | all users, presence, typing | `useRealtime` (`setUsers`, `setPresence`, `setTyping`) |
| [chatSlice.js](Frontend/src/store/chatSlice.js) | active chat, messages, read state | `useRealtime` + `useSendMessage` + `useOpenChat` |
| [groupsSlice.js](Frontend/src/store/groupsSlice.js) | groups, invitations, group typing/timer | `groupsChanged`/`invitationsChanged` events |
| [notificationSlice.js](Frontend/src/store/notificationSlice.js) | notifications, unread counts | `newNotification` + REST |
| [settingsSlice.js](Frontend/src/store/settingsSlice.js) | chat settings, preferences | `chatSettingsChanged` + REST |
| [uiSlice.js](Frontend/src/store/uiSlice.js) | modal/theme flags | component actions |

---

## 16. Error Handling and Application Lifecycle

### 16.1 HTTP error pipeline

```mermaid
flowchart LR
    A[Controller throws / rejects] --> B[AsyncHandler catches Promise rejection]
    B --> C[errorMiddleware]
    C --> D{classify in resolveError}
    D -->|ApiError| E[statusCode + message]
    D -->|MulterError| F[400 "File is too large / Upload failed"]
    D -->|CastError / ValidationError| G[400 "Invalid request"]
    D -->|Mongo 11000 duplicate| H[409 "username/email in use"]
    D -->|entity.too.large| I[413]
    D -->|entity.parse.failed| J[400]
    D -->|anything else| K[500 + console.error]
    E & F & G & H & I & J & K --> L["res.status().json({ success:false, message })"]
```

- **[Utilities/AsyncHandler.js](Backend/Utilities/AsyncHandler.js)** wraps every async route handler: `Promise.resolve(fn(...)).catch(next)`.
- **[Utilities/ApiError.js](Backend/Utilities/ApiError.js)** is the intentional-error type (`statusCode`, `success:false`, `errors[]`).
- **[Middleware/Error.middleware.js](Backend/Middleware/Error.middleware.js)** is registered last in [app.js](Backend/app.js); it never leaks stack traces to clients (only logs 500s server-side).
- If `res.headersSent`, it delegates to `next(err)` so Express's default handler can finish the response.

### 16.2 Socket error pipeline

Every client→server event in [message.socket.js](Backend/Sockets/message.socket.js) goes through the local `handle(event, handler)` wrapper:

1. **Rate guard:** [Sockets/guard.js](Backend/Sockets/guard.js) — per-connection counter, **30 events / 10 s**; excess replies `{ error: "You are sending too fast…" }`.
2. **Try/catch:** handler errors are logged (`console.error`) and answered via the **ack callback** with `{ error: "Something went wrong" }` — the socket never crashes.
3. **Validation-first style:** each handler returns `{ error: ... }` for bad input instead of throwing (e.g. `"Message is empty or too long"`, `"Conversation not found"`, `"You cannot message this contact"`).
4. Success replies: `{ message }`, `{ ok: true }`, `{ ok, count }`, etc. — the client's `emit(..., ack)` receives them.

Auth failures happen earlier, in the [Sockets/index.js](Backend/Sockets/index.js) `io.use(...)` middleware: missing/invalid/revoked token → `next(new Error("Authentication error" | "Invalid token"))` → client receives `connect_error`.

### 16.3 Process lifecycle ([server.js](Backend/server.js))

```mermaid
sequenceDiagram
    participant M as module load
    participant DB as waitForDatabase()
    participant S as server.listen()
    participant K as keepAlive()
    participant OS as OS signals

    M->>M: require config/env (throws if vars missing)
    M->>M: create http server + Socket.IO + expiry sweeper
    M->>DB: up to 10 attempts, 3 s apart
    alt DB connects
        DB->>S: listen(PORT|0, HOST)
        S->>K: start if KEEP_ALIVE_INTERVAL_MS > 0
    else all attempts fail
        DB->>M: process.exit(1)
    end
    OS->>M: SIGINT / SIGTERM
    M->>M: clear keep-alive timer
    M->>M: io.close()
    M->>M: server.close() → mongoose.connection.close() → exit(0)
    Note over M: hard timeout process.exit(1) after 10 s
```

Key behaviors:

- **DB retry:** 10 attempts × 3 s delay before giving up (`waitForDatabase`).
- **Graceful shutdown:** single-flight guard (`shuttingDown`), Socket.IO closed first, then HTTP server, then Mongo; 10-second force-exit safety net.
- **Keep-alive pinger** (Render/free-tier style): pings its own `/api/health` every `KEEP_ALIVE_INTERVAL_MS`; **opt-in only** (default `0` = off); timer is `unref()`'d so it never blocks exit.
- **Expiry sweeper:** [Sockets/expiry.js](Backend/Sockets/expiry.js) runs every 10 s, deletes up to 200 expired messages per pass, releases their media, deletes related notifications, and emits `messageRemoved` to members.

### 16.4 Frontend error handling

- **Axios interceptor** ([Utilities/axios.js](Frontend/src/Utilities/axios.js)): on `401` → attempt `POST /api/refresh-token` once, retry original request; failure → logout/redirect. *(Refresh rotation details documented in Section 10.)*
- **Socket reconnect:** [useRealtime.js](Frontend/src/hooks/useRealtime.js) — `connect_error`/server-forced disconnect → `reconnect()` loops through `GET /api/users/me` (validates session) every 2 s before `socket.connect()`; on every successful re-`connect` after the first, it **re-bootstraps** all lists (`loadEverything`) and reloads open-conversation messages to heal any missed events.
- **Optimistic UI + server truth:** sends append locally, server ack/`receiveMessage` reconciles; failures surface as ack `{ error }`.
- **Errors are mostly `console.error`** in hooks — there is no global toast for API failures (only validation/network paths that components check explicitly).

---

## 17. Issues, Complexity and Code Understanding Notes

> All items below are **observations from reading the code** — nothing was changed. "Not verified" marks runtime behavior that could not be exercised without running the app.

### 17.1 Quirks to know (intentional or harmless)

| # | Observation | Where |
|---|---|---|
| 1 | **Deliberate misspellings preserved:** folder `authantication/`, file `Singin/Singin.jsx` (that's the *signup* page), `Login/Login.jsx` is the *login* page. | [Frontend/src/Components](Frontend/src/Components) |
| 2 | `PORT=0` default → OS-assigned random port (useful in tests/containers); actual port is logged after listen and written back to `config.port`. | [config/env.js](Backend/config/env.js), [server.js](Backend/server.js:95) |
| 3 | Two env aliases for the same value: `FRONTEND_URL` preferred, `CLIENT_URL` legacy fallback. | [config/env.js](Backend/config/env.js:16) |
| 4 | `GET /uploads/files/*` is intentionally **public** (browsers can't send `Authorization` on `<img>`/`<video>`); safety relies on server-generated UUID keys + `isManagedKey` allow-list. | [files.routes.js](Backend/storage/routes/files.routes.js:9) |
| 5 | Socket message limiter (30/10 s) is **per connection**, in-memory — resets on reconnect. | [guard.js](Backend/Sockets/guard.js) |
| 6 | `trust proxy = 1` so rate-limits see real client IPs behind Nginx. | [app.js](Backend/app.js:13) |
| 7 | Disappearing messages: `expiresAt` set at send time; a 10 s sweeper hard-deletes them. Clear-chat (`clearedAt`) is a **per-user read filter**, not a delete. | [expiry.js](Backend/Sockets/expiry.js), [Utilities/chat.js](Backend/Utilities/chat.js) |
| 8 | Deleting "for me" uses `$addToSet deletedFor` + a private `messageRemoved` emit; "for everyone" soft-deletes (`isDeleted`, text replaced, media released) + broadcast `messageDeleted`. | [message.socket.js](Backend/Sockets/message.socket.js:123-153) |
| 9 | `DEVELOPER` var exists in `Frontend/.env` but is never read anywhere in `src/`. | grep: 0 matches |
| 10 | Pre-existing dirty git state (not caused by this documentation pass): `FileSignature.middleware.js` modified; several `Frontend/Design/_extract/*.png` deleted. | `git status` |

### 17.2 Weak spots / potential bugs (documented, not fixed)

| # | Issue | Why it matters | Evidence |
|---|---|---|---|
| 1 | **`blockedChanged` is emitted but never handled.** Backend emits it when a user's block list changes ([user.controller.js:167](Backend/Controller/user.controller.js:167)); the client's handler table in [useRealtime.js](Frontend/src/hooks/useRealtime.js) has no `blockedChanged` entry (grep over `Frontend/src` = 0 matches). Other clients don't refresh block state in realtime. | Stale block UI until reload | grep verified |
| 2 | **No automated tests at all** (no test script, no framework in either `package.json`). | Regressions only caught manually | verified |
| 3 | **Single-process Socket.IO adapter (in-memory).** Horizontal scaling (2+ backend replicas) would break cross-instance delivery — no Redis adapter installed. | Deployment ceiling | no `@socket.io/redis-adapter` in deps |
| 4 | **`markDelivered` on every connect** walks *all* conversations of the user (`Conversation.find({ members: userId })`) then per-conversation `updateMany` — O(conversations) queries each reconnect. | Latency for heavy users; no index shown on `expiresAt` sweep either (`Message.find({ expiresAt ... })` scans unless a TTL/compound index exists — index presence **Not verified**) | [receipts.js](Backend/Sockets/receipts.js:20-38) |
| 5 | **Notification fan-out is one `Notification.create` per receiver** inside `Promise.all` (plus one socket emit each) — group messages to N members = N inserts in one tick. | Write amplification in big groups | [deliver.js](Backend/Sockets/deliver.js:60-72) |
| 6 | **Expiry sweeper deletes serially** (await inside `for`, max 200 per 10 s). Expired backlog > 200/10 s falls behind permanently until caught up. | Slow reclaim under burst | [expiry.js](Backend/Sockets/expiry.js:10-23) |
| 7 | **Client `reconnect()` verifies session via `GET /users/me` before reconnecting** — good — but on `disconnect` with reason `io server disconnect` only; other disconnect reasons rely on socket.io auto-retry (`connect_error` path). Subtle, easy to break when editing. | Fragile reconnect matrix | [useRealtime.js](Frontend/src/hooks/useRealtime.js:117-122) |
| 8 | **Secrets hygiene:** `.env` files are gitignored (verified pattern in use) and this document shows placeholders only — but `Frontend/.env` carries a `DEVELOPER` value with unknown purpose. | Ops clarity | — |
| 9 | **`express-rate-limit` behind Nginx** requires `trust proxy` (present) — if deployed behind *two* proxies (e.g. Cloudflare → Nginx), `1` may be insufficient → limits could key on proxy IP. **Not verified** beyond current compose file (one proxy layer). | Rate-limit correctness in prod | [app.js](Backend/app.js:13) |
| 10 | **`sanitizeInput` strips `$`-prefixed and dotted keys** from `req.body/query` (NoSQL-injection guard) — but socket payloads (`message.socket.js` handlers) are *not* passed through it; they rely on manual `isObjectId`/`isValidText` validation instead. | Two different defense layers for the same threat class | [Security.middleware.js](Backend/Middleware/Security.middleware.js) vs [message.socket.js](Backend/Sockets/message.socket.js) |

### 17.3 Complexity hotspots (hardest files to read)

1. **[useRealtime.js](Frontend/src/hooks/useRealtime.js)** — 200+ lines, 20+ socket handlers, reconnection, bootstrap, visibility handling in one effect. Read it last, after understanding the slices.
2. **[message.socket.js](Backend/Sockets/message.socket.js)** — 8 event handlers, visibility filters (`clearedAt`, `deletedFor`), forward limits, replies.
3. **[group.controller.js](Backend/Controller/group.controller.js)** — permissions matrix (admin/owner/member), invitations, join requests, invite-link resets.
4. **[storageService.js](Backend/storage/services/storageService.js)** — streaming, Range requests, CDN vs proxy delivery, provider matrix.
5. **[Utilities/chat.js](Backend/Utilities/chat.js)** — the "single source of truth" for message visibility (`visibleFilter`, `getClearedAt`, `expiryFor`, `toClientMessage`).

---

## 18. Learning Roadmap — Understand My Own Project

Follow this order; each step only depends on the ones before it. Files are linked so you can jump straight in.

### Phase 1 — Boot and see it run (½ day)

1. Read [README.md](README.md) for setup commands.
2. Start locally (Docker: `docker compose -f docker-compose.dev.yml up`, or run `npm run dev` in `Backend/` + `Frontend/`).
3. Open the app, register two users in two browsers, send a message.
4. Visit `/api/health` — confirm `db: "connected"`.

### Phase 2 — Request lifecycle (1 day)

5. Trace `POST /api/users/login`: [routes/users.js](Backend/routes/users.js) → [auth.controller.js](Backend/Controller/auth.controller.js) → [userSchema.models.js](Backend/models/userSchema.models.js) password compare → [tokens.js](Backend/Utilities/tokens.js) → response.
6. Read [app.js](Backend/app.js) top-to-bottom: understand **middleware order** (security headers → CORS → JSON → sanitize → static → rate-limit → routes → error handler).
7. Read [Error.middleware.js](Backend/Middleware/Error.middleware.js) + [AsyncHandler.js](Backend/Utilities/AsyncHandler.js) — now every controller makes sense.

### Phase 3 — Frontend state (1–1.5 days)

8. Read [main.jsx](Frontend/src/main.jsx) → [App.jsx](Frontend/src/App.jsx) (routes, `ProtectedRoute`).
9. Read the 7 slices in [store/](Frontend/src/store) — know what `chat`, `users`, `notification`, `settings` hold.
10. Read [Utilities/axios.js](Frontend/src/Utilities/axios.js) — the refresh-token interceptor.
11. Read [constants/api.js](Frontend/src/constants/api.js) — every REST endpoint the UI can call.

### Phase 4 — Real-time core (1.5–2 days) ⭐ hardest

12. Read [socket.js](Frontend/src/socket.js) and [Sockets/index.js](Backend/Sockets/index.js) — handshake auth.
13. Read [Sockets/user.socket.js](Backend/Sockets/user.socket.js) — presence + typing (smallest socket file, good warm-up).
14. Read [useRealtime.js](Frontend/src/hooks/useRealtime.js) alongside [Sockets/deliver.js](Backend/Sockets/deliver.js) — match each `emit` on the server to its `on` handler on the client (Section 6 tables help).
15. Read [message.socket.js](Backend/Sockets/message.socket.js) — send/edit/delete/react/pin/star/forward.
16. Read [receipts.js](Backend/Sockets/receipts.js) (delivered/seen) and [expiry.js](Backend/Sockets/expiry.js) (disappearing messages).

### Phase 5 — Data model and visibility rules (1 day)

17. Read all 7 files in [models/](Backend/models) — note indexes and ref fields.
18. Read [Utilities/chat.js](Backend/Utilities/chat.js) — `visibleFilter`/`getClearedAt` explain why "clear chat" doesn't delete anything for others.
19. Read [Utilities/blocks.js](Backend/Utilities/blocks.js) + [membership.js](Backend/Utilities/membership.js) — the two guards used everywhere.

### Phase 6 — Groups, files, security (1–1.5 days)

20. Read [group.controller.js](Backend/Controller/group.controller.js) with the permissions/invitations flows (Section 7).
21. Read the storage stack: [storageClient.js](Backend/storage/config/storageClient.js) → [storageService.js](Backend/storage/services/storageService.js) → [files.routes.js](Backend/storage/routes/files.routes.js).
22. Read [Auth.middleware.js](Backend/Middleware/Auth.middleware.js), [sessions.js](Backend/Utilities/sessions.js) (revocation), [Security.middleware.js](Backend/Middleware/Security.middleware.js), [RateLimit.middleware.js](Backend/Middleware/RateLimit.middleware.js).

### Phase 7 — Ship it (½ day)

23. Read [docker-compose.yml](docker-compose.yml) vs [docker-compose.dev.yml](docker-compose.dev.yml) and [nginx.conf](Frontend/nginx.conf).
24. Read [server.js](Backend/server.js) shutdown/keep-alive paths (Section 16.3 diagram).
25. Skim Section 17's issue list — decide which ones you'd fix first.

**Total: ~6–8 focused days** to genuinely own this codebase.

---

## 19. Verification Log

Everything below was checked while writing this document. Counts are from actual filesystem/grep results, not estimates.

### 19.1 Scope and counts

| Metric | Count | How verified |
|---|---|---|
| Backend source files analyzed (`.js`, excl. `node_modules`) | **59** | `Get-ChildItem Backend -Recurse -Filter *.js` |
| Frontend source files analyzed (`src/**/*.js` + `*.jsx`) | **80** | `Get-ChildItem Frontend/src -Recurse -Include *.js,*.jsx` |
| Total source files | **139** | sum of the two above |
| HTTP endpoints documented | **44** | grep of `router.(get\|post\|put\|patch\|delete)` across [routes/](Backend/routes) + [app.js](Backend/app.js) (`/`, `/api/health`) + [files.routes.js](Backend/storage/routes/files.routes.js) (`GET *`) |
| Socket events documented | **29** (9 client→server, 20 server→client) | grep of `socket.on(` / `.emit(` across [Backend/Sockets](Backend/Sockets) + controllers; cross-checked against the client handler table in [useRealtime.js](Frontend/src/hooks/useRealtime.js) |
| Mongoose models | **7** | directory listing of [Backend/models](Backend/models) |
| Express middleware modules | **6** | directory listing of [Backend/Middleware](Backend/Middleware) |
| Utility modules | **13** | directory listing of [Backend/Utilities](Backend/Utilities) |
| Controllers | **8** | directory listing of [Backend/Controller](Backend/Controller) |
| Redux slices | **7** | directory listing of [Frontend/src/store](Frontend/src/store) |
| Frontend custom hooks | **5** | directory listing of [Frontend/src/hooks](Frontend/src/hooks) |
| Backend runtime deps | **12** (+1 dev) | [Backend/package.json](Backend/package.json) |
| Frontend runtime deps | **8** (+8 dev) | [Frontend/package.json](Frontend/package.json) |
| Env vars documented | **19 backend** (incl. `NODE_ENV`) + **2 frontend** | names extracted from `.env.example` files + `process.env` / `import.meta.env` greps; **values never read or printed** |
| AI/LLM integration | **0** | case-insensitive grep for `openai\|gpt\|anthropic\|llm\|prompt\|ai-` across the repo → no matches (Section 8) |

### 19.2 Document integrity checks

- **TOC anchors** match actual `## N.` headings (1–19) — both re-grepped after writing.
- **Relative links** point to paths that exist (all file paths taken from live directory listings during this session).
- **Mermaid diagrams** (architecture, module graph, error pipeline, lifecycle sequence, plus those in Sections 1–12) reflect code actually read in this session; syntax checked for balanced nodes/edges.
- **No secrets:** only placeholder formats (`your-secret-key`, `mongodb+srv://<user>:<pass>@…`) appear; no `.env` value was ever printed.
- **Marked items:** runtime-only behavior is labeled **Not verified** (index existence, double-proxy rate-limiting).

### 19.3 Non-modification confirmation

- The **only** file created is `PROJECT_DEEP_DIVE.md` (this document), in the project root.
- `git status` shows the same pre-existing dirty state as before the session began (`Backend/Middleware/FileSignature.middleware.js` modified; `Frontend/Design/_extract/*.png` deletions) and **no other changes**.
- No source file, route, model, config, Docker file, dependency, or environment variable was edited, added, or removed.

---

*End of document — Chat Karo complete technical reference.*