# Naye features

## Pehle ye karo
- Message ticks (sent, delivered, read). `seenBy` field model me hai, use nahi hota.
- Purane messages thode-thode karke load karna (pagination).
- Reply to a message (quote) aur forward.
- Group chat. `isGroup`, `groupName` model me hai, UI aur API nahi hai.
- Forgot password email se.

## Chat
- Emoji reactions
- Voice message record karna
- Pinned aur starred messages
- "Delete for me" aur "Delete for everyone"
- Link preview aur message me clickable links
- Sab chats me ek saath search
- Chat ka media gallery (photos, documents)
- Chat mute aur archive

## User
- About / status line
- Block aur report user
- Last seen aur online chhupane ka option
- Profile photo crop karna

## Security
- Refresh token httpOnly cookie me rakhna (abhi sessionStorage me hai)
- Access token 15 minute ka karna (abhi 7 din)
- Do-step login (OTP)
- "Sab devices se logout" button
- Upload file ka asli type content se check karna aur virus scan
- Media URL sirf chat members ko dena (signed URL)

## App
- Mobile push notification (PWA + service worker)
- Audio aur video call (WebRTC)
- Server ek se zyada ho to Socket.IO Redis adapter
- Automated tests aur CI
