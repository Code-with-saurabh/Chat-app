<div align="center">

# 💬 Chat Karo

> A modern full-stack real-time chat application built with the **MERN Stack**, **Socket.IO**, and **JWT Authentication**.

🚧 **Status:** Actively Under Development

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-Visit-success?style=for-the-badge)](https://chat-karo-test-1.abasthan.app/login)
[![Backend API](https://img.shields.io/badge/API-Backend-blue?style=for-the-badge)](https://fold-wry-gecko.abasthan.app/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

</div>

---

# 📑 Table of Contents

- About
- Features
- Tech Stack
- Project Architecture
- Folder Structure
- Screenshots
- Installation
- Environment Variables
- Running Locally
- API Overview
- Socket Events
- Roadmap
- Known Issues
- Future Improvements
- Learning Outcomes
- Deployment
- Contributing
- Author

---

# 📖 About

**Chat Karo** is a real-time chat application built to explore production-level full-stack development using the MERN Stack.

The project focuses on:

- REST API Development
- JWT Authentication
- Real-Time Communication using Socket.IO
- MongoDB Database Design
- Redux State Management
- Secure Backend Architecture
- Cloud Deployment

This project is continuously improving as I learn more advanced backend and frontend concepts.

---

# ✨ Features

## ✅ Currently Available

**Accounts & Security**
- User Registration & Login
- JWT access + refresh tokens with rotating, revocable sessions
- Protected routes and authenticated Socket.IO handshake
- bcrypt password hashing
- Rate limiting on auth, search and upload routes
- Input sanitisation and security headers
- Block / unblock users

**Messaging**
- Real-time 1-1 messaging over Socket.IO
- Online status, last seen, read receipts (delivered / seen)
- Typing indicators
- Emoji picker
- Message reactions
- Reply, forward, quote and copy
- Message edit
- Message delete (for me / for everyone)
- Message pinning and starring
- In-conversation message search
- Media sharing — images, video, audio and PDF
- Chat wallpaper, clear chat, disappearing messages

**Groups**
- Create, update and delete groups
- Admin roles and granular permissions
- Invite members, invite links, join by code, join requests
- Promote / demote admins, remove members, leave group

**Sidebar & Settings**
- Chats / Groups tabs with archived chats
- User search
- Profiles — avatar, username, email, password, bio / status
- In-app notifications (bell, unread badges, toasts)
- Desktop notifications with per-type preferences
- Dark / light / system theme

**Infrastructure**
- MongoDB Atlas
- Hybrid upload chain: **DBByte (S3) → Cloudinary → local disk**
- Backend delivery route for private buckets
- Docker multi-stage images, Nginx serving the frontend
- Docker Hub image for the backend

---

## 🚧 Upcoming Features

- Friend Requests
- Web Push Notifications (Service Worker)

Longer-term backlog lives in [Readme/FUTURE_FEATURES.md](./Readme/FUTURE_FEATURES.md):
QR code profile sharing, stories / status, group voice rooms, collaborative
whiteboard, group events and a shared task manager.

---

# 🛠 Tech Stack

## Frontend

- React.js
- Vite
- Redux Toolkit
- React Router DOM
- Axios
- Socket.IO Client
- TanStack React Virtual
- Plain CSS

## Backend

- Node.js
- Express.js
- MongoDB + Mongoose
- Socket.IO
- JWT (access + refresh)
- bcryptjs
- express-rate-limit
- Multer
- AWS SDK for S3 + Cloudinary (hybrid uploads)

## Tooling

- Docker / Docker Compose
- Nginx (production frontend)
- ESLint

---

# 🏗 Project Architecture

```text
                User
                  │
                  ▼
         React + Redux Frontend
                  │
     REST API + Socket.IO Client
                  │
                  ▼
         Express.js Backend
          │               │
          │               │
     JWT Authentication   Socket.IO
          │               │
          └───────┬───────┘
                  │
             MongoDB Atlas
```

---

# 📂 Folder Structure

```text
Chat-App
│
├── Backend
│   ├── Controller
│   ├── Middleware
│   ├── models
│   ├── routes
│   ├── Sockets
│   ├── storage            # S3-compatible object storage module
│   ├── Utilities
│   ├── config
│   ├── Scripts            # seed scripts
│   ├── uploads
│   ├── Dockerfile
│   ├── app.js
│   └── server.js
│
├── Frontend
│   ├── public
│   ├── src
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── index.html
│   ├── vite.config.js
│   └── eslint.config.js
│
├── Readme                # screenshots + FUTURE_FEATURES.md
├── docker-compose.yml
├── docker-compose.dev.yml
├── LICENSE
└── README.md
```

---
# 📸 Screenshots

## 🔐 Login Page

![Login Page](./Readme/login.png)

---

## 📝 Register Page

![Register Page](./Readme/signup.png)

---

## 👥 User Search

![User Search](./Readme/search-user.png)

 
---

## 💬 | User Chat

![User Search](./Readme/image.png)

---

## 👤 User Profile

![User Profile](./Readme/profile.png)

---

## 🖥 Frontend Structure

![Frontend Structure](./Readme/Frontend.png)

---

## ⚙️ Backend Structure

![Backend Structure](./Readme/Backend.png)

---

## 🗄️ Database

![Database](./Readme/database.png)

---

## 🔌 API Testing

![Postman](./Readme/postman.png)

---

## ⚡ Socket.IO Flow

![Socket.IO](./Readme/socket.png)
---

# 🚀 Installation

Clone the repository

```bash
git clone https://github.com/Code-with-saurabh/Chat-app.git
```

Go inside the project

```bash
cd Chat-app
```

---

## Backend Setup

```bash
cd Backend

npm install

npm start
```

---

## Frontend Setup

```bash
cd Frontend

npm install

npm run dev
```

---

# 🔑 Environment Variables

Copy the examples in `Backend/.env.example` and `Frontend/.env.example`.

## Backend (.env)

```env
PORT=5000
HOST=0.0.0.0
MONGO_URI=
CLIENT_URL=http://localhost:5173
FRONTEND_URL=http://localhost:5173

JWT_SECRET=
JWT_REFRESH_SECRET=

# 0 = keep-alive self ping off (recommended, and the default)
KEEP_ALIVE_INTERVAL_MS=0

# Optional - Cloudinary fallback for uploads
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Optional - object storage. Leave STORAGE_PROVIDER empty for local uploads.
# Hybrid chain: STORAGE_PROVIDER -> Cloudinary -> local disk.
STORAGE_PROVIDER=dbbyte
DBBYTE_ENDPOINT=https://s3.dbbyte.com
DBBYTE_REGION=us-east-1
DBBYTE_BUCKET=chat-app
DBBYTE_ACCESS_KEY_ID=
DBBYTE_SECRET_ACCESS_KEY=
DBBYTE_CDN_BASE=
# proxy = serve through /uploads/files (private bucket, default)
# cdn   = public CDN URL, requires DBBYTE_CDN_BASE + a public bucket
STORAGE_DELIVERY=proxy
```

`STORAGE_PROVIDER` accepts `dbbyte`, `s3`, `r2` or `b2`. Credentials are read as
`<PROVIDER>_ACCESS_KEY_ID` / `<PROVIDER>_SECRET_ACCESS_KEY`, with generic
`STORAGE_*` names as a fallback.

---

## Frontend (.env)

```env
VITE_API_URL=http://localhost:5000
```

---

# 🌐 Live Demo

## Frontend

https://chat-karo-test-1.abasthan.app/login

---

## Backend

https://fold-wry-gecko.abasthan.app/

---

# 📡 API Overview

All routes are mounted under `/api`.

## Auth & Users

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | /api/users/register | Register (optional avatar) |
| POST | /api/users/login | Login |
| GET | /api/users/me | Current user |
| GET | /api/users/search | Search users |
| GET | /api/users/allUsers | All users |
| POST | /api/users/update-profile | Update profile |
| POST | /api/users/:userId/block | Block user |
| DELETE | /api/users/:userId/block | Unblock user |
| POST | /api/refresh-token | Rotate tokens |
| POST | /api/logout | Logout |
| POST | /api/logout-all | Logout everywhere |

## Messages & Notifications

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | /api/messages/conversation | Create or open a conversation |
| GET | /api/messages/conversation/:id | Fetch messages |
| GET | /api/messages/search/:id | Search inside a conversation |
| POST | /api/messages/media/:id | Send a media message |
| GET | /api/messages/notifications | List notifications |
| PUT | /api/messages/notifications/read | Mark notifications read |

## Groups

| Method | Endpoint | Description |
|---------|----------|-------------|
| GET / POST | /api/groups | List / create groups |
| PATCH / DELETE | /api/groups/:groupId | Update / delete group |
| GET | /api/groups/invitations | List invitations |
| POST / DELETE | /api/groups/invitations/:invitationId | Respond to or cancel an invitation |
| POST | /api/groups/:groupId/invitations | Invite members |
| GET / POST | /api/groups/join/:code | Preview / join by invite link |
| PUT | /api/groups/:groupId/permissions | Group permissions |
| POST | /api/groups/:groupId/invite-link | Reset invite link |
| POST | /api/groups/:groupId/leave | Leave group |
| DELETE | /api/groups/:groupId/members/:userId | Remove member |
| PUT | /api/groups/:groupId/admins/:userId | Promote / demote admin |
| POST | /api/groups/:groupId/requests/:userId | Approve / reject join request |

## Chat Settings

| Method | Endpoint | Description |
|---------|----------|-------------|
| GET | /api/chats/settings | All chat settings |
| GET | /api/chats/starred | Starred messages |
| PUT | /api/chats/preferences | Notification preferences |
| PUT | /api/chats/status | Status text |
| PUT | /api/chats/:conversationId/settings | Mute / archive / pin / wallpaper |
| POST | /api/chats/:conversationId/wallpaper | Upload wallpaper image |
| POST | /api/chats/:conversationId/clear | Clear chat |
| PUT | /api/chats/:conversationId/disappearing | Disappearing messages |
| GET | /uploads/files/* | Object storage delivery |

---

# ⚡ Socket Events

## Client → Server

| Event | Description |
|--------|-------------|
| sendMessage | Send a message |
| editMessage | Edit a message |
| deleteMessage | Delete for me / for everyone |
| reactMessage | Add or remove a reaction |
| forwardMessage | Forward to other conversations |
| pinMessage | Pin or unpin |
| starMessage | Star or unstar |
| typing / stopTyping | Typing indicator |
| groupTyping | Group typing indicator |

## Server → Client

| Event | Description |
|--------|-------------|
| receiveMessage | New message arrived |
| messageEdited / messageRemoved / messagePatched | Message lifecycle updates |
| messagesDelivered / messagesSeen | Read receipts |
| userOnline / userOffline / userJoined / userUpdated | Presence and profile sync |
| userTyping / userStopTyping / groupTyping | Typing state |
| groupsChanged / invitationsChanged / chatSettingsChanged / blockedChanged | State sync |
| newNotification | New notification |

---

# 🛣 Roadmap

## ✅ Done

- ✅ Authentication (JWT access + refresh) and authorisation
- ✅ Socket.IO integration
- ✅ Real-time messaging, online users, last seen, read receipts
- ✅ Typing indicators
- ✅ Reactions, reply, forward, edit, delete, pin, star
- ✅ Group chats with roles, permissions and invitations
- ✅ Message search, chat settings, wallpapers, disappearing messages
- ✅ Emoji picker, user profiles, block / unblock
- ✅ In-app and desktop notifications
- ✅ Dark mode
- ✅ Image and file upload with DBByte + Cloudinary fallback
- ✅ Docker, Nginx and Docker Hub image

## ⏳ Planned

- ⏳ Friend requests
- ⏳ Web push notifications
- ⏳ QR code profile sharing, stories, voice rooms, whiteboard, events, tasks
  (see [Readme/FUTURE_FEATURES.md](./Readme/FUTURE_FEATURES.md))

---

# 🐞 Known Issues

- Some UI improvements are in progress.
- Performance optimizations are ongoing.
- More validations will be added in future releases.

---

# 📈 Future Improvements

- Redis Caching
- PostgreSQL + Prisma
- CI/CD Pipeline
- Unit Testing
- Integration Testing
- AWS Deployment
- Kubernetes Deployment
- WebRTC Video Calling

---

# 🎯 Learning Outcomes

During this project I learned:

- Full Stack Application Development
- REST API Design
- MongoDB Schema Design
- Authentication using JWT
- Password Hashing
- Socket.IO
- Redux Toolkit
- Cloud Deployment
- Backend Folder Structure
- Production-Level Project Organization

---

# 🚀 Deployment

| Service | Platform |
|----------|----------|
| Frontend | Abasthan (Nginx container) |
| Backend | Abasthan + [Docker Hub](https://hub.docker.com/r/saurabhsharmaeasyskill01/chat-karo-backend) |
| Database | MongoDB Atlas |
| Object Storage | DBByte (S3-compatible), Cloudinary fallback |

### Docker

```bash
docker compose up --build
```

Backend image only:

```bash
docker build -f Backend/Dockerfile --target production -t chat-karo-backend .
```

---

# 🤝 Contributing

Contributions are welcome.

If you'd like to improve the project:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push your branch
5. Open a Pull Request

---

# 👨‍💻 Author

**Saurabh Sharma** — Full Stack MERN Developer (React, Node.js)

Saurabh Sharma is a Full Stack Developer specializing in the MERN stack (MongoDB, Express, React, Node.js). He builds scalable, production-ready SaaS platforms, REST APIs and performance-first web applications from prototype to production.

- **Website:** https://saurabhsharma.is-a.dev/
- **Email:** saurabhsharma12166@gmail.com
- **Phone:** +91 9327115687
- **GitHub:** https://github.com/Code-with-saurabh
- **LinkedIn:** https://www.linkedin.com/in/saurabh-sharma-64643128b/

**Skills:** React.js, Next.js, Node.js, Express.js, MongoDB, JavaScript, TypeScript, System Architecture, Web Performance Optimization, Socket.IO, Redux Toolkit, JWT Authentication, Docker, Nginx, MERN stack.

**Experience:**
- Senior Faculty — Easy Skill Career Academy (2025 – Present)
- Full Stack Developer — Rainbow Services (2023 – 2024)

**Projects:**
- Chat Karo (this project) — https://chat-karo-v1.netlify.app/
- React Ecommerce Site — https://ecommercebazaar.netlify.app/
- Typing Arena — https://typing-arena-play.netlify.app/
- SlotSync — https://slotsync-easyskill.netlify.app/

**About Chat Karo:** Free real-time chat app with 1-1 messaging, group chats, reactions, read receipts, typing indicators, media sharing, and secure JWT auth — built with MongoDB, Express.js, React, Node.js, Socket.IO, and Redux Toolkit.

**Keywords:** saurabh, saurabhsharam, saurabhsharma, saurabhsharma.is-a.dev, mern, MERN stack, full stack developer, chat karo, real-time chat app, React, Node.js, Socket.IO.

---

# ⭐ Support

If you found this project helpful,

Please consider giving it a ⭐ on GitHub.

It helps motivate me to continue building and improving open-source projects.

---

<div align="center">

Made with ❤️ by **Saurabh Sharma**

</div>
