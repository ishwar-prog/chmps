# Chumps Motion Lab

A Next.js web application for directing launch films, product explainers, and motion graphics. The app features a portfolio showcase at `/` and a browser-scoped conversational studio client at `/studio`, backed by PostgreSQL (via Drizzle ORM) and connected to an external motion engine service.

## Features

- **Portfolio Showcase (`/`)**: Interactive landing page featuring the Chumps mascot, smooth scrolling (Lenis), WebGL2 pixel-reveal transitions (`PixelReveal`), visual direction gallery, and showcase modal player.
- **Motion Studio (`/studio`)**: Conversational brief and storyboard client with browser-session-scoped project history, visual direction presets (`Ink`, `Thread`, `Print`, `Handmade`, `Gloss`, `Steel`, `Custom`), URL/screenshot reference attachments, shot editing, storyboard generation, and `16:9` / `9:16` MP4 rendering via a streaming NDJSON API.
- **Persistent Briefs**: Briefs and message revisions are saved to PostgreSQL (`motion_briefs` table) before planning, so draft history remains intact even when the motion engine is offline.
- **API Proxy Routes**:
  - `GET /api/health` — Database connectivity check.
  - `POST /api/production` — Streams planning, editing, storyboard, and render job progress from the motion engine.
  - `GET /api/media` — Proxies private storyboard frames and rendered video outputs with HTTP range support.

## Tech Stack

- **Framework**: Next.js 16 (App Router) & React 19
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS v4 & custom CSS
- **Database**: PostgreSQL with Drizzle ORM & `drizzle-kit`
- **Motion & UI**: Lenis, Lucide React, Geist Sans & Mono fonts, WebGL2 shader reveal

## Project Structure

```text
├── public/                 # Static SVG brand assets (eyes.svg, logo.svg)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── health/     # DB health check endpoint
│   │   │   ├── media/      # Authenticated range-aware media proxy
│   │   │   └── production/ # Streaming job orchestration endpoint
│   │   ├── studio/         # Conversational studio UI, server actions & types
│   │   ├── brand.tsx       # Logo and interactive Chumps mascot
│   │   ├── directions.ts   # Visual direction presets
│   │   ├── globals.css     # Global styles & design tokens
│   │   ├── layout.tsx      # Root layout & Geist fonts
│   │   ├── page.tsx        # Portfolio landing page
│   │   ├── PixelReveal.tsx # WebGL2 pixel-reveal image transition
│   │   └── site.css        # Landing page styles
│   └── db/
│       ├── index.ts        # PostgreSQL pool & Drizzle client
│       └── schema.ts       # `motion_briefs` table schema
├── drizzle.config.json     # Drizzle Kit configuration
├── next.config.ts          # Next.js configuration (18MB server action body limit)
├── package.json
└── tsconfig.json
```

## Prerequisites

- **Node.js** 20+ (Node 24+ recommended if also running the external motion engine)
- **npm**
- **PostgreSQL** database running locally or remotely
- *(Optional)* External [Motion Graphics (`motion_saas`)](https://github.com/ParthVarekar/Motion_Graphics) engine for live storyboard generation and MP4 rendering

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` (or `.env.local`) and fill in your values:

   ```bash
   cp .env.example .env
   ```

   | Variable | Required | Default | Description |
   | --- | --- | --- | --- |
   | `DATABASE_URL` | Yes | — | PostgreSQL connection string (e.g. `postgresql://postgres:postgres@127.0.0.1:5432/app_db`) |
   | `MOTION_WEB_URL` | No | `http://127.0.0.1:5100` | Origin of the running `mgs web` motion engine service |

3. **Push the database schema**

   ```bash
   npx drizzle-kit push
   ```

4. **Start the development server**

   ```bash
   npm run dev -- -p 5101
   ```

   Open [http://localhost:5101](http://localhost:5101) for the portfolio or [http://localhost:5101/studio](http://localhost:5101/studio) for the studio.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across the repository |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |

## Motion Engine Service

The rendering engine is a separate service, not a bundled dependency. Use a trusted, isolated development environment.

Follow [motion_saas](https://github.com/ParthVarekar/Motion_Graphics) for Node 24+, pnpm, browser, and FFmpeg requirements. In that checkout:

1. Install its pinned dependencies.
2. Configure `MGS_MODEL_URL` (and `MGS_MODEL_KEY`, if required) for a compatible model on the **engine** side — never expose these keys to the browser. Screenshot region extraction requires a vision-capable model.
3. Run `pnpm mgs web` on loopback port `5100` (the standalone REST server on port `5110` lacks the project state, media, and screenshot web routes).
4. If the engine runs on another origin, set `MOTION_WEB_URL` in this app's environment.

### Behavior & Limitations

- Without a model and running engine, drafts and history still work, and no video is fabricated.
- Revisions request a fresh plan using the combined brief rather than incremental natural-language patching.
- Guided built-in looks are used for **Steel** (`machined`) and **Gloss** (`gradient-pop`). Other directions use guided shot planning followed by the versioned video spec and `write` per custom scene.
- Custom scene instructions are limited by the engine's 240-character `shows` field, and a model's direction fidelity is not guaranteed.
- Keep the server connection open for long-running jobs. The `16:9` and `9:16` render options request MP4 outputs, not separate platform preset packages.
- **Preview media note**: `public/` currently includes `logo.svg` and `eyes.svg`. Showcase thumbnails (`0.jpg`–`5.jpg`), film posters, and MP4 previews referenced by the landing/studio pages must be supplied separately if you wish to display them locally.

## Security Notice

This is **not** a hosted multitenant engine. Run it only with an isolated engine and trusted users. Before any public production deployment, add:

- Account authentication and authorization
- Resource limits and rate limiting
- Engine sandboxing (including network isolation for captures and generated scene execution)
- Durable job resumption
- Storage retention policies

The session cookie (`motion_session`) grants access to browser-scoped drafts; deleting a conversation does not delete engine files. Do not expose the unauthenticated motion engine directly to the public internet.

## Sources & Credits

Portfolio sources:

- [Official showcase](https://github.com/ParthVarekar/Motion_Graphics/blob/main/docs/showcase.md)
- [Launch It direction](https://github.com/ParthVarekar/Motion_Graphics/blob/main/examples/six-ways/direction.md)
- Original eye mark from `examples/six-ways/logo.svg`

Confirm rights to publish brand and film assets before deployment.
