# Features

## Ab app me hain

- Bhejne se pehle image, video, audio aur PDF ka preview, caption ke saath
- Image, video aur PDF usi page par viewer me khulte hain
- Message limit 65,536 characters, counter ke saath
- Message seen ticks
- Notification list, in-app popup aur browser notification, click par message khulta hai
- Light, Dark aur System theme
- Naya user bina refresh ke sabko dikhta hai
- Profile photo hatana
- Sab devices se logout

## Aage la sakte hain

### Pehle ye karo

- Purane messages thode-thode karke load karna (pagination)
- Reply (quote) aur forward
- Group chat (`isGroup`, `groupName` model me pehle se hai)
- Forgot password email se

### Chat

- Emoji reactions
- Voice message record karna
- Pinned aur starred messages
- "Delete for me"
- Link preview aur clickable links
- Sab chats me ek saath search
- Chat ka media gallery
- Chat mute aur archive

### User

- About / status line
- Block aur report user
- Last seen aur online chhupane ka option
- Profile photo crop karna

### Security

- Refresh token httpOnly cookie me rakhna
- Do-step login (OTP)
- Upload par virus scan
- Media URL sirf chat members ko (signed URL)

### App

- PWA aur mobile push notification
- Audio aur video call (WebRTC)
- Socket.IO Redis adapter
- Automated tests aur CI
