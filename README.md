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

## Quick start (host laptop)

1. Install **Node.js 20 or newer** from <https://nodejs.org> (one time, needs internet).
2. Download this project and double-click **`start-quiz.bat`** on Windows, or run `./start-quiz.sh` on macOS/Linux.
   The first run installs and builds the app (needs internet once). After that it works offline.
3. The host screen opens at <http://localhost:3000/host>. Put it on the projector and press **Fullscreen**.

Or from a terminal:

```bash
npm install
```

```bash
npm run build
```

```bash
npm start
```

The console prints the addresses: the host screen and editor (`localhost`), and the address players join at (`http://192.168.x.x:3000/play`).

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
   (This requires the GitHub Pages version; see below.)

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

### Installing the team app (GitHub Pages)
The offline app needs HTTPS to install on phones, so it is published as a static site:
1. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push to `main`. The *Team app (GitHub Pages)* workflow publishes it to
   `https://<user>.github.io/<repo>/team/`.
3. If your repository is somewhere else, set `NEXT_PUBLIC_TEAM_APP_URL` when building the host app so that
   *Copy link* points to the right address.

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
| `npm run build:static` | Static team app in `out/` (set `BASE_PATH`, e.g. `/Offline-Kahoot`) |
| `npm test` | Unit tests (scoring, timeline, pack crypto, game state machine) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |

**Stack:** Next.js 16 (App Router) + TypeScript, Tailwind CSS v4, shadcn/ui (Radix), framer-motion, Socket.IO,
@noble crypto (pure JS, so it works on plain-http LAN pages), Web Audio sound effects. Fonts are self-hosted (Montserrat and Cairo), so no CDN is needed.

```
server.ts                 HTTP server: Next.js + JSON API + Socket.IO (host laptop)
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
