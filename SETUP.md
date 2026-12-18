# BangaloreFix: put it online for everyone

This makes BangaloreFix a real website (for example `https://bangalorefix.web.app`) that opens on any phone,
signs people in with Google, and can be installed to the home screen like an app. Everything below is free.

## 1. Create the Firebase project (about 10 minutes, in your browser)

1. Go to <https://console.firebase.google.com> and sign in with your Google account.
2. Click **Create a project**. Name it `bangalorefix`. You can turn Google Analytics off. Click **Create**.
3. **Turn on Google login:** left menu **Build → Authentication → Get started → Sign-in method → Google → Enable**.
   Pick your email as the support email, then **Save**.
4. **Create the database:** left menu **Build → Firestore Database → Create database**.
   Location: **asia-south1 (Mumbai)**. Start in **production mode**. Click **Create**.
5. **Make yourself admin:** in Firestore, click **Start collection**.
   - Collection ID: `admins`
   - Document ID: your Gmail address in small letters, for example `yourname@gmail.com`
   - Add one field: `role` (string) = `owner`. **Save**.
   Add one document per extra admin the same way.
6. **Get the web config:** click the gear icon → **Project settings** → scroll to **Your apps** → click the **`</>`** (Web) icon.
   App nickname `bangalorefix-web`, tick nothing else, click **Register app**.
   Firebase shows a block starting with `const firebaseConfig = {`. **Copy the values inside the braces and send them to Claude**,
   or paste them into `public/firebase-config.js` yourself.

## 2. Put it online (from this folder, in PowerShell)

You need Node.js (already installed on this laptop).

```powershell
npm install -g firebase-tools
```

```powershell
firebase login
```

```powershell
firebase use --add
```
Pick the `bangalorefix` project and give it the alias `default`.

```powershell
firebase deploy --only hosting,firestore
```

At the end it prints **Hosting URL: https://bangalorefix-xxxx.web.app**. That is your website.

## 3. Check it

- Open the link on your phone. Tap **Continue with Google**, then **Continue as citizen**, and file a test report.
- On a second phone, sign in with another Google account: the report appears there too.
- On Android Chrome, use the menu → **Install app** (or the **Install BangaloreFix on this phone** button). On iPhone Safari: **Share → Add to Home Screen**.
- Sign in on the **Admin** tab with the email you added in step 1.5: it should say **Admin access verified**.

## Who can do what (firestore.rules)

| | Citizen (any Google account) | Admin (email in `admins`) |
|---|---|---|
| See reports | yes | yes |
| File a report as themselves | yes | yes |
| Upvote, comment | yes | yes |
| Change status, delete, merge duplicates | no | yes |
| Edit officers and phone numbers | no | yes |

## Optional extras (not free)

- **Video uploads** need Firebase Storage, which needs the pay-as-you-go **Blaze** plan on new projects (a card is required;
  small projects usually stay within the free allowance). Then: **Build → Storage → Get started**, set
  `window.ENABLE_VIDEO = true` in `public/firebase-config.js`, add `"storage": { "rules": "storage.rules" }` to `firebase.json`,
  and deploy with `firebase deploy --only hosting,firestore,storage`.
- **Login by mobile number (OTP)** also needs the Blaze plan.

## Changing the app later

The app itself lives in `../civicfix/index.html`. After changing it, run `python build.py` here to rebuild
`public/index.html`, then deploy again.

## Known limits (good to mention in your report)

- Citizens could edit someone else's comment text through the database API, because comments are stored inside the report.
  A stronger design keeps comments in their own sub-collection with per-comment rules.
- The reporter's real name is stored even on anonymous reports, so admins can see it. Signed-in users using the raw API could read it too.
- Officer messages go out through WhatsApp links that an admin sends by hand; automatic SMS needs a paid service such as MSG91 or Twilio.
