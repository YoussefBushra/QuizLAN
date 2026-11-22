# ✝ Church Quiz — offline Kahoot-style competitions

A live quiz game for church competitions (10–20 players in one room) that needs **no internet**.
It has two modes, and both score the same way:

| | **Live (LAN) mode** | **Offline team-pack mode** |
|---|---|---|
| Network | Local Wi-Fi only (router, laptop hotspot or phone hotspot with data off) | **None at all** during the contest |
| Who plays | Every player on their own phone | One phone per team (team leader) |
| Scoring | On the host laptop (server clock) | On each leader's phone, verified by the host |
| Projector | Questions, timer, answer chart, leaderboard, podium | Start code, countdown, question timeline, results podium |

The interface is in Arabic and English (with full right-to-left support), and works on a projector, laptop and phones.

---

## For users (no technical knowledge needed)

1. Open the **Church Quiz website** and click **Download for Windows** or **Download for Mac**.
2. Install it, then open **Church Quiz** from the desktop or Applications.
   The first time, Windows may say *"Windows protected your PC"*: click **More info → Run anyway**.
   On a Mac, right-click the app → **Open** the first time.
3. Read **How to use** on the website, or press **F1** in the app. It covers the hotspot, the live game and the offline contest, in Arabic and English.

You only need internet to download it. After that everything works offline.

## Publishing (for the maintainer)

### Website on Vercel (landing page, downloads, guide, team-leader app)
1. On <https://vercel.com>: **Add New → Project → Import** this GitHub repository.
2. Leave the settings as they are. `vercel.json` already sets the build (`npm run build:static`, output `out/`).
   Every push now deploys automatically, and pull requests get preview links.
3. Copy the site address (e.g. `https://church-quiz.vercel.app`). On GitHub, go to **Settings → Secrets and variables → Actions → Variables**
   and add `SITE_URL` with that address, so the desktop app's *Copy link* points to your site.
   (Hosts can also type it on the *Offline contest → Share* screen.)

### Contact form (on the website)
The form on the home page posts to a small Vercel function (`api/contact.ts`) that emails you each message via
[Resend](https://resend.com) (free tier is enough). Your email address is never in the website's code.
1. Create a free Resend account and an API key.
2. In Vercel → your project → **Settings → Environment Variables**, add:
   - `RESEND_API_KEY` — the key from Resend
   - `CONTACT_TO_EMAIL` — the inbox that should receive messages (with Resend's test sender this must be the email you signed up with)
   - `CONTACT_FROM_EMAIL` *(optional)* — e.g. `Church Quiz <hello@your-domain.com>` once you verify a domain in Resend
3. Redeploy. Until these are set, the form politely says it couldn't send.

Replies go straight to the visitor (their address is set as *reply-to*). Bots are filtered with a hidden field and a minimum fill time.

### Desktop installers (GitHub Releases)
1. Bump `"version"` in `package.json` (e.g. `1.0.1`) when you release an update.
2. On GitHub: **Actions → Release desktop app → Run workflow**.
   This builds `Church-Quiz-Setup.exe` (Windows) and `Church-Quiz-mac-arm64.dmg` / `Church-Quiz-mac-x64.dmg` (Mac)
   and publishes them as the latest release. The website's download buttons always point to the latest release.
3. The apps are not code-signed (free), so users see a one-time warning; the guide explains it.

### Running from source (developers)

```bash
npm install
```

```bash
npm run build
```

```bash
npm start
```

Or run the desktop app from source with `npm run desktop`.

> The host screen, editor and offline-contest tools only open **on the host laptop itself** (localhost),
> so players on the Wi-Fi can't see the editor or a contest's start code. Set `ALLOW_REMOTE_HOST=1` to turn that off.

---

## Mode 1 — Live game over local Wi-Fi

**Network:** the laptop and phones must be on the same Wi-Fi network, but it does **not** need internet:
- A €20–30 travel router (e.g. GL.iNet) is the most reliable option and handles 20+ phones.
- A laptop hotspot (Windows: Settings → Mobile hotspot) works for small groups. Many cap at about 8 devices.
- A phone hotspot **with mobile data turned off** also works. Many phones cap at 5–10 devices.

**Flow**
1. On the host screen, pick a quiz. The lobby shows the join address and a QR code.
2. Players scan the code, type their name (and a team, if you want team scores) and see their name pop up on the projector.
3. Press **Start**. Each question is shown for 4 seconds ("get ready"), then the answers open and the timer runs.
4. When everyone has answered or the time runs out, the projector shows the answer chart. Each phone shows correct/wrong, points and rank.
5. **Leaderboard** after each question, then a **podium** with confetti at the end. Results are saved in `data/results/`.

Space, Enter or → advances the game, so a presentation clicker works. If a phone locks or drops off the Wi-Fi, the player
reopens the page and keeps their score.

> 💡 Phones may complain that the Wi-Fi has "No internet". Tell players to choose **Stay connected** and to switch off mobile data.
> This tip is also shown on the join screen.

## Mode 2 — Offline contest (no network at all)

For when there is no Wi-Fi at all. Each team leader plays on their own phone, the phone keeps the score, and the host verifies it.

**Before the event** (on the host laptop: Home → *Offline contest*)
1. Choose a quiz and click **Create contest**. This makes an **encrypted contest pack** and a secret 6-character **start code**.
2. Send the pack to the team leaders:
   - **Copy link** and send it on WhatsApp. The link opens the team app with the contest inside it.
     The pack travels in the link's `#…` part and is never uploaded anywhere.
   - Or **Download pack file** and share the file. Leaders tap *Open pack file* in the team app.
   - Or, on the same Wi-Fi, leaders open `http://<laptop>:3000/team` and tap *Download from host laptop*.
3. Leaders open the team app once while online and **Add to Home Screen**. From then on it opens without internet.

The questions are encrypted (AES-GCM, key derived from the start code), so **nobody can read them before the contest**.

**At the contest** (tab *2. Start together*)
1. Click **Show start code**. Leaders type their team name and the code, and their phone unlocks the questions and shows a big **START** button.
2. Click **Count down & GO**. The projector counts 3‑2‑1 and every leader taps **START** on "GO".
3. Every phone now runs the **same fixed timeline**: get ready → answer → reveal, for each question.
   The projector follows the same timeline. By default it does not show the correct answers, so late starters can't copy them.
   The speed bonus is measured from when the question appeared *on that phone*, so a second or two of start difference is still fair.
4. At the end each phone shows the **final score**, a **6-character verification code** and a QR code.

**Collect scores** (tab *3. Collect scores*)
- Each leader announces *team name + score + code*. The host types them in and clicks **Verify**.
  A changed score or name won't match the code.
- Or the leader shows the QR code to the laptop webcam (**Scan QR**). The host then re-scores every answer with the same engine (✓ *all answers*).
- **Reveal winners** shows the podium.

> Verification makes cheating detectable, but it is not bank-grade: a determined teenager with developer tools
> could, in theory, forge a result. For church competitions this is more than enough.

### Installing the team app
The offline app needs HTTPS to install on phones, so it lives on the website (Vercel): `https://<your-site>/team/`.
Leaders open it once with internet and **Add to Home Screen**; after that it opens with no network.

---

## Writing quizzes
Open **Quiz editor** (<http://localhost:3000/editor>):
- 2–4 answers per question. Click the coloured shape to mark the correct answer.
- Time limit per question, an optional picture (resized and stored inside the quiz), and *double points*.
- **Import CSV** (e.g. exported from Excel or Google Sheets) with columns:
  `question, answer A, answer B, answer C, answer D, correct (A–D), seconds`.
  The header row is optional, and C/D may be empty for true/false.
- Import/export JSON to share quizzes between laptops. Quizzes are stored as JSON in `data/quizzes/`.

Two sample quizzes (English and Arabic) are included.

## Scoring (both modes)
Correct answer: `points × (1 − 0.5 × time used ÷ time limit)`, so 1000 for an instant answer down to 500 at the buzzer.
Wrong or no answer: 0. Team score in live mode is the **average** of the team members, so team size doesn't matter.
The rules live in `src/lib/engine.ts` and are shared by the server, the host and the offline app.

---

## Development

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload (custom server + Next.js) |
| `npm run build` / `npm start` | Production build / start (port `PORT`, default 3000) |
| `npm run build:static` | Static website + team app in `out/` (Vercel; set `BASE_PATH` for a sub-path host) |
| `npm run desktop` | Build and open the desktop app (Electron) |
| `npm run dist:win` / `dist:mac` / `dist:dir` | Build desktop installers locally (`release/`) |
| `npm test` | Unit tests (scoring, timeline, pack crypto, game state machine) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |

**Stack:** Next.js 16 (App Router) + TypeScript, Tailwind CSS v4, shadcn/ui (Radix), framer-motion, Socket.IO,
@noble crypto (pure JS, so it works on plain-http LAN pages), Web Audio sound effects. Fonts are self-hosted (Montserrat and Cairo), so no CDN is needed.

```
server.ts                 CLI entry (npm start) → src/server/start.ts
src/server/start.ts       HTTP server: Next.js + JSON API + Socket.IO (host laptop)
electron/main.ts          desktop app: starts the server in-process, opens a window
src/app/docs/             user guide (src/content/docs.ts, English + Arabic)
src/components/site/      website landing page + download buttons
src/lib/engine.ts         shared scoring + offline timeline
src/lib/game.ts           live game state machine
src/lib/pack.ts           offline pack encryption + result verification
src/lib/store.ts          JSON storage in data/
src/app/host/             projector screens (live game, offline contest)
src/app/play/             player phone page
src/app/team/             offline team-leader app (PWA)
src/app/editor/           quiz editor
src/components/ui/        shadcn/ui components
src/components/game/      answer tiles, countdown, leaderboard, podium, QR
```
