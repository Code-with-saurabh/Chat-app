# Bugs

## Theek kiye

### Security
- Koi bhi logged-in user kisi bhi conversation ke messages padh aur search kar sakta tha.
- Edit aur delete ka event sab connected users ko jata tha.
- Socket se koi bhi media URL message me daala ja sakta tha.
- Socket CORS sabke liye khula tha.
- Login batata tha ki username exist karta hai ya nahi.
- Password bina purana password diye badal jata tha.
- Register me koi validation nahi tha.
- Avatar me video ya PDF bhi upload ho jata tha.
- `.env.example` me asli jaise secrets the.

### App
- `/update-profile` galat API se data laata tha, isliye fields khali aate the.
- Cloudinary ke bina profile photo save nahi hoti thi.
- Galat password par page reload ho jata tha aur error nahi dikhta tha.
- Abhi bheja hua message edit ya delete nahi hota tha.
- Naya user refresh ke bina dusron ko nahi dikhta tha.
- Notification par click karne se chat nahi khulti thi.
- Mobile par notification button chat khole bina nahi milta tha.
- Bina photo wale user ko server ka file path image ke roop me jata tha.
- Khud ko message karne par galat conversation khul sakti thi.
- Database connect fail hone par retry nahi hota tha.
- Avatar upload na karne par bhi register me khali file field jata tha.

### Docker
- Dev compose me backend start nahi hota tha (nodemon image me nahi tha).
- Uploads container restart/rebuild par delete ho jate the.
- Backend MongoDB ready hone se pehle start ho jata tha.

## Abhi baaki
- Secrets git history me ab bhi hain. MongoDB password, imgbb key aur Cloudinary keys badalna zaroori hai.
- `Frontend/.env` git me tracked hai.
- Messages ek saath load hote hain, lambi chat slow hogi.
- Android Chrome par PDF page ke andar preview nahi hota, Download button use karna padta hai.
- Cloudinary free account me PDF delivery band ho sakti hai (dashboard setting).
- Media URL jiske paas ho wo file dekh sakta hai.
- Password badalne ke baad purana access token expire hone tak chalta hai.
- Browser notification sirf tab aati hai jab app ka tab khula ho.
- Purani notifications se exact message nahi khulta, sirf chat khulti hai.
- Email verification nahi hai.
