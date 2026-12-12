# Bugs

## Is baar theek kiye (test karna baaki hai)

- CSS last push se pehle wala wapas lagaya.
- `/update-profile`: purana username naye rule se match na ho to kuch bhi save nahi hota tha.
- Purani notification par click karne se list neeche scroll ho jati thi, exact message par nahi rukti thi.
- Download fail hone par file nayi tab me khul jati thi.
- PDF viewer me PDF preview ki jagah download ho sakta tha.
- Notification list me bina Cloudinary wali profile photo nahi dikhti thi.
- Password badalne ke baad purana access token chalta rehta tha.
- Refresh token database me plain text me save hota tha.
- File ka content check nahi hota tha, sirf type ka naam dekha jata tha.

## Pehle theek kiye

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
- `multer` 1.x me known security issues hain, 2.x par upgrade karna chahiye.
- Sab messages ek saath load hote hain, lambi chat slow hogi.
- Android Chrome par PDF page ke andar preview nahi hota, Download use karna padta hai.
- Cloudinary free account me PDF delivery band ho sakti hai (dashboard setting).
- Cloudinary se purani file delete nahi hoti.
- Media URL jiske paas ho wo file dekh sakta hai.
- Login `sessionStorage` me hai, isliye nayi tab me dobara login karna padta hai.
- Browser notification sirf tab aati hai jab app ka tab khula ho.
- Email verification aur forgot password nahi hai.
- Automated tests nahi hain.

## Upgrade ke baad dhyan rakho

- Sab users ko ek baar dobara login karna padega.
- Purane messages par single tick dikhega jab tak saamne wala wo chat dobara nahi kholta.
