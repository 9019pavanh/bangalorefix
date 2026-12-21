# BangaloreFix

**Report civic problems in Bengaluru (potholes, garbage, broken streetlights, water leaks) in English or ಕನ್ನಡ, and track them until they are fixed.**

🌐 **Live app:** https://bangalorefix.web.app  
📣 **Ad page (English / ಕನ್ನಡ):** https://bangalorefix.web.app/ad.html

## Features

- **Sign in with email or Google**: citizens use email + password (with password reset) or Google; admins sign in with their Google account.
- **3-step report**: category → description with optional photo or short video → location and area.
- **Accurate location**: the app reads GPS for about 3 seconds and keeps the most accurate reading. A spoken tip in the user's language (English or Kannada) explains this first.
- **Automatic routing**: each category maps to the right department.
- **Track status**: Reported → Acknowledged → In progress → Resolved, with a timeline.
- **Community**: upvotes, comments, issue chat, duplicate-report warning, leaderboard.
- **Views**: live issues list and board, Bengaluru area map, insights charts, activity alerts, department directory.
- **Bilingual**: the whole interface works in English and ಕನ್ನಡ; colour themes and dark mode.
- **Admin console** (for officials listed in the Firestore `admins` collection): reports table, users list, duplicate merging, activity log, database viewer.
- **Installable (PWA)**: add to the home screen on Android or iPhone; no Play Store app needed.

## Install on your phone

No Play Store or App Store needed. BangaloreFix installs straight from the website.

**Android (Chrome):**
1. Open **https://bangalorefix.web.app** in Chrome.
2. Tap the **⋮** menu (top right).
3. Tap **Add to Home screen** (or **Install app**), then **Install**.
4. The BangaloreFix icon appears on your home screen. Tap it to open it like an app.

**iPhone (Safari):**
1. Open **https://bangalorefix.web.app** in Safari.
2. Tap the **Share** button (square with an arrow, at the bottom).
3. Scroll down and tap **Add to Home Screen**, then **Add**.
4. The BangaloreFix icon appears on your home screen.

**Laptop (Chrome or Edge):** open the site and click the **install icon** at the right end of the address bar.

To remove it, long-press the icon and choose **Uninstall** (Android) or **Remove App** (iPhone).

## Tech stack

| Part | Used |
|---|---|
| Front end | One HTML file with plain JavaScript and CSS (no framework) |
| Login | Firebase Authentication (email + password, Google) |
| Database | Cloud Firestore (asia-south1, Mumbai) |
| Hosting | Firebase Hosting |
| Offline / install | Service worker + web app manifest |

## Project structure

```
bangalorefix/
├── src/index.html          ← the app source (edit this)
├── build.py                ← builds public/index.html from src/index.html
├── public/                 ← what Firebase Hosting serves
│   ├── index.html          ← built app (do not edit by hand)
│   ├── ad.html             ← bilingual ad page
│   ├── firebase-config.js  ← Firebase web config
│   ├── firebase-shim.js, google-login.js
│   ├── manifest.webmanifest, sw.js, icons/
│   └── qr.png              ← QR code to the live app
├── firestore.rules         ← database security rules
├── storage.rules
├── firebase.json, .firebaserc
└── SETUP.md                ← full Firebase setup guide
```

## Run locally

```bash
python build.py
python -m http.server 5173 --directory public
```
Open http://localhost:5173. (Google sign-in works only on a domain authorised in Firebase, such as localhost.)

## Deploy

```bash
npm install -g firebase-tools
firebase login
python build.py
firebase deploy --only hosting,firestore:rules
```

See [SETUP.md](SETUP.md) for creating the Firebase project from scratch.

## Note about the Firebase key

`public/firebase-config.js` holds the Firebase **web** config. Every website that uses Firebase sends this to the browser, so it is not a secret. The data is protected by `firestore.rules`, which only let signed-in users write their own reports and only admins change status.

## License

MIT, see [LICENSE](LICENSE).
