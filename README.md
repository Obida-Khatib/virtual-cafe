# Virtual Café

Features: shareable rooms, pixel avatars, chat + bubbles + typing, floating reactions, synced Cheers, coffee bar, 4 themes (+ warmth/rain), ambient mixer, Tic-Tac-Toe, Rock-Paper-Scissors, Trivia / Truth / Dare cards, shared Jukebox with equalizer, sticky notes, Pomodoro timer, live clock. Everything persists in Firestore.

## 1. Create the Firebase project (free)
1. Go to https://console.firebase.google.com → **Add project** → name it → turn Analytics off → **Create**.
2. **Build → Firestore Database → Create database** → *Production mode* → choose a region → **Enable**.
3. Open the **Rules** tab → replace everything with the contents of `firestore.rules` → **Publish**.
4. Click the gear → **Project settings** → **Your apps** → **Web (`</>`)** → register the app (skip Hosting) → copy the `firebaseConfig` values.

## 2. Paste your Firebase config
In the project root, copy `.env.example` to `.env`:
```
cp .env.example .env
```
Open `.env` and paste the values from the config object (no quotes):
```
VITE_FB_API_KEY=<apiKey>
VITE_FB_AUTH_DOMAIN=<authDomain>
VITE_FB_PROJECT_ID=<projectId>
VITE_FB_APP_ID=<appId>
```
`src/firebase.js` reads these automatically, so you never edit it.

## 3. Run locally
```
npm install
npm run dev
```
Open the printed URL → **Open a new café** → choose a nickname/avatar → click **🔗 Copy invite link** and send it to friends.

## 4. Deploy free on Vercel
1. Create a GitHub repo and push this folder (`.env` is local only; add `.env` to `.gitignore`).
2. Go to https://vercel.com → sign in with GitHub → **Add New → Project** → import the repo. Vercel auto-detects **Vite** (build: `npm run build`, output: `dist`).
3. Expand **Environment Variables** and add the same four `VITE_FB_*` names and values.
4. Click **Deploy**. Share `https://<your-app>.vercel.app/?room=cafe-1234`.

If you change env vars later, redeploy from the Vercel dashboard.

## Notes
- Browsers only allow sound after a click; if audio is silent, click anywhere in the café.
- Rules are open per room (no sign-up by design). To harden, enable Firebase Anonymous Auth and require `request.auth != null`.
- Jukebox accepts YouTube links and direct audio files (.mp3/.ogg/.wav). YouTube pages can't be tapped for real audio analysis, so the equalizer animates with play state.

## Admin dashboard
- Open **🛡 Admin** in any café. The first person to open it in a room sets that room's admin password (stored only as a salted SHA-256 hash in the room document); after that everyone must enter it. Admins can delete single messages (also via × in chat), clear all messages, lock chat, mute users, kick users, and unban them.
- Forgot the password? In the Firebase console open `rooms/<room>` and delete the `adminHash` field.
- Security note: this gate runs in the browser, and the Firestore rules are open, so a technically skilled user could bypass it. For real enforcement, add Firebase Auth plus rules or Cloud Functions.

## Language, popups, chat order
- The **EN | عربي** switch (café window corner, and on the start screens) flips the interface and RTL layout. Menu names (tabs, drinks, themes, games) stay in English by design.
- Sub-windows are centered popups on desktop (≥1024px), side drawers on tablets, and full-screen sheets on phones.
- Chat is one line per message, strictly sorted by send timestamp (ties broken by message ID), never grouped by user.
