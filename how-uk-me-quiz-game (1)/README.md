# how uk me ? — Cute 4D Cat Girl Instagram Quiz Game

Ek super cute, interactive **Instagram Story Friendship Quiz** game (`how uk me ?`) featuring a **4D animated cat-outfit girl** companion, **10 pre-built choice questions**, **player name entry at start**, **transparent Instagram link inspection & Open Graph rich previews**, **Application Details hub**, **live friend leaderboard**, and **downloadable 9:16 Instagram Story PNG cards**.

## Features Included

- **4D Interactive Cat-Outfit Girl Companion**: Mouse/touch & gyroscope 3D perspective parallax, soft glossy rim reflection, breathing motion, floating hearts/paws depth layers, and 5 cohesive mood poses (`hero`, `asking`, `happy`, `shy`, `trophy`).
- **Start With Name Entry**: Every player enters their name (and optional `@instagram` handle) before starting the 10-question game.
- **10 Pre-Built Choice Questions (Hinglish & English)**: Zero typing needed for players — just tap `A`, `B`, `C`, or `D`. Instant confetti & sound chimes on right answers!
- **Insta Inspection & Open Graph Preview**:
  - Works with both `/play/[code]` and Youtest-style `/?id=[code]&q=m&fbclid=...` links!
  - Full dynamic Open Graph (`og:title`, `og:description`, `og:image`, `twitter:card`) so links look rich in Instagram DMs, Stories & WhatsApp.
  - Dedicated **`/inspect`** hub & landing inspection card showing detected source (Instagram in-app browser, `fbclid`, `igsh`, device/OS, viewport), live link preview simulator, and full **Application Details**.
- **Creator Quiz Builder (`/create`)**: Make your own 10-question link in 30 seconds with smart preset templates, shuffleable question bank, and instant share link generation.
- **Share Center & Story Card PNG (`/share/[code]`)**: Copy links, download a 1080×1920 Instagram Story PNG card, and view live friend scores + Instagram click insights.
- **Self-Host Ready**: Clean Next.js 16 (App Router) + PostgreSQL + Drizzle ORM + `.env.example` + Web App Manifest.

## Quick Setup (Local / Download & Run Anywhere)

### 1. Install dependencies
```bash
npm install
```

### 2. Setup `.env`
Copy `.env.example` to `.env` and fill in your PostgreSQL connection string:
```bash
cp .env.example .env
```

### 3. Push Database Schema & Seed Sample Quizzes
```bash
npx drizzle-kit push
npx tsx src/db/seed.ts
```

### 4. Start Development or Production Build
```bash
# Development
npm run dev

# Production
npm run build
npm run start
```

Open `http://localhost:3000` in your browser!

## Deploying to Cloudflare Workers (`@opennextjs/cloudflare`)

This app is pre-configured for **Cloudflare Workers** using the official `@opennextjs/cloudflare` adapter (dynamic SSR, API routes, and Neon/PostgreSQL via Drizzle ORM — NOT a static export).

### 1. Required Environment Variable Names in Cloudflare Workers
In **Cloudflare Dashboard → Workers & Pages → `how-uk-me` → Settings → Variables and Secrets** (or via `npx wrangler secret put <NAME>`), configure:

- **Secret**:
  - `DATABASE_URL` — Your Neon / PostgreSQL connection string (`*.neon.tech` automatically uses the stateless `@neondatabase/serverless` HTTP driver with Drizzle ORM!)
- **Variables** (non-secret runtime/build configuration):
  - `NEXT_PUBLIC_APP_URL` — Your deployed Workers or custom domain URL (e.g. `https://how-uk-me.<your-subdomain>.workers.dev`)
  - `NEXT_PUBLIC_APP_NAME` — Brand name (default: `how uk me ?`)
  - `NEXT_PUBLIC_APP_VERSION` — App version string (default: `1.0.0`)
  - `NEXT_PUBLIC_DEFAULT_QUIZ_CODE` — Default quiz code shown on `/` (default: `HOWUK1`)
  - `NEXT_PUBLIC_ENABLE_AUDIO` — `"true"` or `"false"`
  - `NEXT_PUBLIC_ENABLE_INSTA_INSPECTOR` — `"true"` or `"false"`

*(Note: For Cloudflare Workers Builds / CI, also set the `NEXT_PUBLIC_*` build variables so Open Graph metadata embeds your production domain.)*

### 2. Local Cloudflare Workers Preview
```bash
cp .dev.vars.example .dev.vars   # Add your local or Neon DATABASE_URL
npm run preview                  # Builds with OpenNext and runs inside workerd
```

### 3. Deploy to Cloudflare Workers
```bash
npx wrangler login
npx wrangler secret put DATABASE_URL
npm run deploy
```

Other helpful scripts:
- `npm run build:cf` — Runs `opennextjs-cloudflare build` and outputs `.open-next/worker.js` + `.open-next/assets`
- `npm run upload` — Builds and uploads a new Worker version without immediately promoting it
- `npm run cf-typegen` — Regenerates `cloudflare-env.d.ts` from `wrangler.jsonc`

## Deploying to Vercel / Railway / Render

1. Push this project folder to a GitHub repository (or upload directly).
2. Create a PostgreSQL database (Neon, Supabase, Railway Postgres, or Render Postgres).
3. Add environment variables from `.env.example` in your hosting dashboard (`DATABASE_URL`, `NEXT_PUBLIC_APP_URL`, etc.).
4. Run `npx drizzle-kit push` and `npx tsx src/db/seed.ts` once against your production database.
5. Share your live link (`https://your-domain.com/?id=YOUR_CODE` or `/play/YOUR_CODE`) on your Instagram Story sticker or bio!

## Project Structure

```
.
├── wrangler.jsonc               # Cloudflare Workers configuration (nodejs_compat + assets)
├── open-next.config.ts          # Official @opennextjs/cloudflare adapter config
├── cloudflare-env.d.ts          # Generated Cloudflare binding types (`npm run cf-typegen`)
├── .dev.vars.example            # Template vars for local Wrangler Workers preview
├── .env.example                 # Template environment variables
├── public/images/               # 6 cohesive 4D cat-outfit girl renders + OG banner
├── src/
│   ├── app/
│   │   ├── page.tsx             # Home + ?id=CODE landing & name entry
│   │   ├── play/[code]/         # Full 10-question game & results + leaderboard
│   │   ├── create/              # Build your own 10-question quiz
│   │   ├── share/[code]/        # Share links, IG Story PNG generator & analytics
│   │   ├── inspect/             # Insta Inspection, OG Simulator, App Details & .env
│   │   ├── manifest.ts          # PWA web app manifest
│   │   └── api/                 # REST API route handlers (health, quizzes, attempts, inspections, app-details)
│   ├── components/              # 4D Cat Girl Stage, TopNav, StoryCardCanvas, InspectionCard
│   ├── db/                      # Drizzle schema, connection pool, idempotent seed script
│   └── lib/                     # Question bank, UA/link inspector, audio synth, helpers
└── README.md
```

## Privacy Note

The Instagram link inspection feature strictly reads standard HTTP request metadata (`User-Agent`, `Referer`, and URL query flags like `fbclid`/`igsh`) transparently with no hidden tracking or spyware. Secret environment variables are never exposed to the browser.
