# KahootBP — Kahoot-style competitions without internet

A live quiz game for groups — classrooms, clubs, events, family nights (10–20+ players in one room) — that needs **no internet**.
The laptop runs the quiz on the projector; players answer on their phones over a local Wi-Fi or a phone hotspot.

- Arabic (Egyptian) and English interface, right-to-left support
- Questions with pictures, double points, import from Excel/CSV
- Speed scoring, live leaderboard, team scores and a podium
- Desktop app for Windows and Mac — no Node.js or terminal needed

## For users (no technical knowledge needed)

1. Open the **KahootBP website** and click **Download for Windows** or **Download for Mac**.
2. Install it, then open **KahootBP** from the desktop or Applications.
   The first time, Windows may say *"Windows protected your PC"*: click **More info → Run anyway**.
   On a Mac, right-click the app → **Open** the first time.
3. Read **How to use** on the website, or press **F1** in the app. It covers the hotspot, running a quiz and writing questions, in Arabic and English.

You only need internet to download it. After that everything works offline.

## Publishing (for the maintainer)

### Website on Vercel (landing page, downloads, guide, contact form)
1. On <https://vercel.com>: **Add New → Project → Import** this GitHub repository.
2. Leave the settings as they are. `vercel.json` already sets the build (`npm run build:static`, output `out/`).
   Every push now deploys automatically, and pull requests get preview links.

### Contact form (on the website)
The form on the home page posts to a small Vercel function (`api/contact.ts`) that emails you each message via
[Resend](https://resend.com) (free tier is enough). Your email address is never in the website's code.
1. Create a free Resend account and an API key.
2. In Vercel → your project → **Settings → Environment Variables**, add:
   - `RESEND_API_KEY` — the key from Resend
   - `CONTACT_TO_EMAIL` — the inbox that should receive messages (with Resend's test sender this must be the email you signed up with)
   - `CONTACT_FROM_EMAIL` *(optional)* — e.g. `KahootBP <hello@your-domain.com>` once you verify a domain in Resend
3. Redeploy. Until these are set, the form politely says it couldn't send.

Replies go straight to the visitor (their address is set as *reply-to*). Bots are filtered with a hidden field and a minimum fill time.

### Desktop installers (GitHub Releases)
1. Bump `"version"` in `package.json` (e.g. `1.0.1`) when you release an update.
2. On GitHub: **Actions → Release desktop app → Run workflow**.
   This builds `KahootBP-Setup.exe` (Windows) and `KahootBP-mac-arm64.dmg` / `KahootBP-mac-x64.dmg` (Mac)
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

> The host screen and editor only open **on the host laptop itself** (localhost),
> so players on the Wi-Fi can't open the editor or control the game. Set `ALLOW_REMOTE_HOST=1` to turn that off.

---

## How a game works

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

## Writing quizzes
Open **Quiz editor** (<http://localhost:3000/editor>):
- 2–4 answers per question. Click the coloured shape to mark the correct answer.
- Time limit per question, an optional picture (resized and stored inside the quiz), and *double points*.
- **Import CSV** (e.g. exported from Excel or Google Sheets) with columns:
  `question, answer A, answer B, answer C, answer D, correct (A–D), seconds`.
  The header row is optional, and C/D may be empty for true/false.
- Import/export JSON to share quizzes between laptops. Quizzes are stored as JSON in `data/quizzes/`.

Two sample quizzes (English and Arabic) are included.

## Scoring
Correct answer: `points × (1 − 0.5 × time used ÷ time limit)`, so 1000 for an instant answer down to 500 at the buzzer.
Wrong or no answer: 0. Team score is the **average** of the team members, so team size doesn't matter.
The rules live in `src/lib/engine.ts`.

---

## Development

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload (custom server + Next.js) |
| `npm run build` / `npm start` | Production build / start (port `PORT`, default 3000) |
| `npm run build:static` | Static website in `out/` (Vercel; set `BASE_PATH` for a sub-path host) |
| `npm run desktop` | Build and open the desktop app (Electron) |
| `npm run dist:win` / `dist:mac` / `dist:dir` | Build desktop installers locally (`release/`) |
| `npm test` | Unit tests (scoring, game state machine, contact form) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |

**Stack:** Next.js 16 (App Router) + TypeScript, Tailwind CSS v4, shadcn/ui (Radix), framer-motion, Socket.IO,
@noble crypto (pure JS, so it works on plain-http LAN pages), Web Audio sound effects. Fonts are self-hosted (Montserrat and Cairo), so no CDN is needed.

```
server.ts                 CLI entry (npm start) → src/server/start.ts
src/server/start.ts       HTTP server: Next.js + JSON API + Socket.IO (host laptop)
electron/main.ts          desktop app: starts the server in-process, opens a window
src/app/docs/             user guide (src/content/docs.ts, English + Arabic)
src/components/site/      website landing page + download buttons
src/lib/engine.ts         scoring rules
src/lib/game.ts           live game state machine
src/lib/store.ts          JSON storage in data/
src/app/host/             projector screens (lobby, questions, leaderboard, podium)
src/app/play/             player phone page
src/app/editor/           quiz editor
src/components/ui/        shadcn/ui components
src/components/game/      answer tiles, countdown, leaderboard, podium, QR
```
