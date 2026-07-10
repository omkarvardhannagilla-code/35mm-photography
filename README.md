# 35mm — Cinematic Photography Website

A two-page cinematic photography experience for a South India photography business:

1. **Landing (`/`)** — dark, filmic 3D experience. A vintage 35mm SLR (built procedurally in Three.js, zero binary assets) sits on a stage. Scrolling rotates the camera through 5 story chapters. Clicking the glowing **red shutter button** fires a shutter-blink + flash transition into the portfolio.
2. **Portfolio (`/portfolio`)** — ivory editorial studio site: giant serif hero, infinite photo marquees, sticky about section, services grid, dark equipment band, masonry gallery, FAQ, footer.
3. **AI Assistant** — the floating "Ask the studio" button returns you to the landing page, dollies the 3D camera into its own lens, and the lens becomes the chat. The assistant can:
   - **Book a shoot** — step-by-step conversation collecting name, phone, email, location, event, service, date, time, venue, guests, notes — with validation at every step.
   - **South India gate** — bookings outside Telangana / Andhra Pradesh / Karnataka / Tamil Nadu / Kerala are politely declined (city and state detection built in).
   - **Telegram notification** — completed bookings are sent to the owner's Telegram via a server-side API route (secrets never reach the browser).
   - **Booking history** — saved to `localStorage` on the visitor's device only. No login, no cloud, no database.
   - **Price estimator** — 14-question flow (duration, guests, drone, cinematic film, albums, extra photographers/videographers, live streaming, LED wall…) producing a realistic INR range with an "estimate only" disclaimer.
   - **Free-form questions** — answered by Groq (Llama 3.3 70B) if `GROQ_API_KEY` is set; otherwise a built-in fallback answers from studio facts. **Booking, estimates and history work with zero API keys.**

## Tech stack

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · Framer Motion · GSAP-grade scroll feel via Lenis · Three.js with @react-three/fiber + drei.

## Folder structure

```
app/
  page.tsx              Landing (loader → 3D camera → story → AI lens zoom)
  portfolio/page.tsx    Editorial portfolio
  api/booking/route.ts  Validates + rate-limits + sends Telegram message
  api/chat/route.ts     Optional Groq-powered free-form answers
  layout.tsx            SEO metadata, fonts
  globals.css           Film grain, vignette, design tokens
components/
  landing/              CameraModel, CameraScene, LoadingScreen, StorySections, ShutterFlash
  portfolio/            Nav, Hero, Marquee, About, Services, Equipment, Gallery, Faq, Footer
  ai/                   AIButton, LensZoom, ChatInterface
  shared/               SmoothScroll (Lenis), Reveal
lib/
  ai/                   engine (conversation state machine), intents, validation,
                        southIndia (state/city gate), estimator (INR pricing), storage
  telegram.ts           Server-only Telegram Bot API call
  rateLimit.ts          Server-only sliding-window rate limiter
constants/content.ts    All site copy — edit this to rebrand
types/index.ts          Shared TypeScript types
public/portfolio/       ⚠️ PLACEHOLDER images — replace with real photos (see below)
```

---

## 1 · Run it in VS Code (first time)

1. Install **Node.js 18+** from https://nodejs.org (LTS). Verify: `node -v`
2. Install **VS Code** from https://code.visualstudio.com
3. Unzip this project, then in VS Code: **File → Open Folder** → select the `35mm` folder.
4. Open the built-in terminal: **Terminal → New Terminal** (or `` Ctrl+` ``).
5. Install dependencies:
   ```bash
   npm install
   ```
6. Create your env file:
   ```bash
   cp .env.example .env.local        # Windows: copy .env.example .env.local
   ```
7. Fill in `.env.local` (see **Environment variables** below). You can leave everything empty for a first look — the site runs fully without keys.
8. Start the dev server:
   ```bash
   npm run dev
   ```
9. Open **http://localhost:3000** — wait for the film counter to reach 36, scroll the story, find the **red shutter button** on the camera and click it.
10. Recommended VS Code extensions: *ESLint*, *Tailwind CSS IntelliSense*, *Prettier*.

## 2 · Environment variables

| Variable | Required | What it does |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | For booking alerts | Message **@BotFather** on Telegram → `/newbot` → copy the token |
| `TELEGRAM_CHAT_ID` | For booking alerts | Send your bot any message, then open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `chat.id` |
| `GROQ_API_KEY` | Optional | Free key at https://console.groq.com — enables free-form AI answers |
| `GROQ_MODEL` | Optional | Defaults to `llama-3.3-70b-versatile` |

Secrets live only in `.env.local` (git-ignored) and are read only inside `app/api/*` server routes — they never reach the browser.

## 3 · Replace the placeholder images

`public/portfolio/*.svg` are labelled gradient placeholders so the project ships with zero copyrighted photos. To use real work:

1. Drop your photos into `public/portfolio/` (e.g. `wedding.jpg`).
2. In `constants/content.ts`, update each `file:` entry (e.g. `"wedding.svg"` → `"wedding.jpg"`).
3. That's it — the marquee, gallery and preloader all read from that one list.

Landscape ~1600×1200 images work best; Next.js `<Image>` handles optimization.

## 4 · Push to GitHub

```bash
git init
git add .
git commit -m "35mm photography website"
```
Create an empty repo on https://github.com/new (no README), then:
```bash
git remote add origin https://github.com/<your-username>/35mm-photography.git
git branch -M main
git push -u origin main
```
`.gitignore` already excludes `node_modules`, `.next` and **`.env.local`** — your secrets never get pushed.

## 5 · Deploy to Vercel

1. Go to https://vercel.com → **Add New → Project** → import the GitHub repo.
2. Framework auto-detects as Next.js — keep all defaults.
3. Under **Environment Variables**, add `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, and optionally `GROQ_API_KEY` (+ `GROQ_MODEL`).
4. **Deploy.** Every future `git push` redeploys automatically.
5. Custom domain: Project → Settings → Domains.

## 6 · Feature testing checklist

- [ ] Loader counts to frame 36 and fades out
- [ ] Camera rotates as you scroll through 5 story chapters
- [ ] Red shutter button glows, depresses on click → blink + flash → portfolio
- [ ] Portfolio: hero lines animate in, both marquees scroll opposite directions
- [ ] FAQ accordion opens/closes; all nav anchors scroll
- [ ] "Ask the studio" on portfolio → fades out → lens zoom on landing → chat opens
- [ ] Chat: "book a shoot" → invalid phone (`123`) rejected → valid flow completes
- [ ] Location "Mumbai" → polite out-of-area rejection; "Hyderabad" → accepted
- [ ] Completed booking arrives in your Telegram (with env vars set)
- [ ] "my bookings" shows the saved booking (persists after refresh)
- [ ] "price estimate" → 14 questions → INR range with disclaimer
- [ ] Booking works with **no** env vars (saves locally, shows fallback message)
- [ ] Mobile: chat is full-screen, marquees and gallery reflow

## Security notes

- All secrets are server-side only (`server-only` package guard on `lib/telegram.ts` / `lib/rateLimit.ts`).
- `/api/booking` re-validates every field server-side (phone, email, South-India state) and rate-limits 5 req/min per IP; `/api/chat` 15 req/min.
- Chat renders a safe markdown subset — no HTML injection path.
- Bookings never leave the visitor's device except the one Telegram notification to the owner.
