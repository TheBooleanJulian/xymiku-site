<div align="center">

<img src=".github/assets/hero-banner.png" alt="XYMIKU.39 hero — animated boot sequence with HUD side panels and the MIKU IMAGES KAWAII UPLINK tagline" width="100%" />

# XYMIKU.39

**MIKU IMAGES KAWAII UPLINK (M.I.K.U.)**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06b6d4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
![License](https://img.shields.io/badge/license-AGPLv3%20%2B%20Commercial-00D4C8.svg)

</div>

---

## What it does

A photography portfolio and delivery site for a Hatsune Miku cosplay photographer, styled as a retro-futuristic "archive console" — boot sequences, scanlines, HUD-style corner brackets, waveform decorations, and terminal/diagnostics jargon framing each gallery as a piece of retrieved signal data. "39" recurs throughout as the site's signature motif.

The homepage doubles as the event photo finder, the full archive index, and a **Fanart & Art Comms** section that credits and links back to human artists.

## Features

- **Boot-sequence hero** — an animated diagnostic startup screen gives way to the main hero, flanked by HUD side panels (capture-module dials, uplink signal waveform, live parameter readouts).
- **Instagram marquee** — auto-scrolling feed of the latest @xymiku.39 posts, fetched at build time from the Meta Graph API (primary) or RSS.app (fallback).
- **Photo delivery search** — "find your photos" bar that submits to `/gallery?q=…`; the full archive page filters events live by name and links each card to its LuxSync gallery.
- **Uplink timeline** — horizontal-scrolling record of selected shots by year, driven by `curated_images.timeline_pick`.
- **Character index** — catalogued grid of cosplayed characters with per-character counts, driven by `characters` + `curated_images`.
- **Featured cosplay** — masonry-style featured-work grid, driven by `curated_images.featured`.
- **Fanart & Art Comms** — a human-made art wall with artist credits/links plus an open contact CTA for fanart, commissions and collabs. Managed from `/admin` and stored in `xymiku_site.fanart`; renders a graceful "art wall opens soon" state until pieces are added.
- **Admin dashboard** (`/admin`) — Supabase Auth-gated CRUD for events, curated images, characters and fanart.
- **Sticky HUD navigation** — animated mobile hamburger menu (closes on link click or Escape), in-page anchor links to every section.
- **SEO & accessibility** — canonical URLs, Open Graph/Twitter cards with a generated OG image, JSON-LD (WebSite + Person), `robots.txt`, `sitemap.xml`, `noindex` on `/admin`, skip-to-content link, visible focus rings and reduced-motion handling.

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, static export target) |
| UI | [React 19](https://react.dev) |
| Language | TypeScript |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) (`@theme` design tokens in `app/globals.css` — cyan/black HUD palette) |
| Animation | [Framer Motion](https://www.framer.com/motion/) for boot-sequence, marquee and HUD animations |
| Backend/data | [Supabase](https://supabase.com) client (`@supabase/supabase-js`), schema `xymiku_site` in the shared `thebooleanjulian` project |
| Photo delivery | [LuxSync](https://github.com/TheBooleanJulian/luxsync-v3) reads/caches Google Drive folders; this site stores only metadata |
| Fonts | Space Grotesk (display) + JetBrains Mono (technical/HUD text) |
| Deployment target | [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/) (static export in `out/`, Workers Builds) |

## Screenshots

|                               System diagnostics & photo search                                |                                 Uplink timeline & character index                                  |
| :----------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------: |
| ![Stat grid framed as system diagnostics, plus the find-your-photos search bar](.github/assets/system-diagnostics.png) | ![Horizontal-scroll shoot timeline above a grid of cosplayed characters](.github/assets/timeline-and-characters.png) |

> The screenshots above were captured during the early mock-data build and have not been
> refreshed; the live homepage now renders real event covers from Drive via LuxSync
> (including the hero photo from `public/hero.jpg`). Populate `curated_images` and
> `characters` in `/admin` to replace the "work in progress" states in the timeline,
> character index and featured grids.

## Current State

The homepage (`app/page.tsx`) composes these components in order:

| Component | Status | Description |
|---|---|---|
| `Header` | Done | Sticky nav with an animated mobile hamburger menu; links to real in-page anchors, `/gallery` and external channels. |
| `Hero` | Live | Animated boot sequence, HUD side panels, waveform decorations, `public/hero.jpg`, two CTAs (photo search, uplink timeline). |
| `InstagramFeed` | Live build-time data, currently offline fallback | Build-time feed from the Graph API (when configured) or RSS.app; shows a "SIGNAL OFFLINE" card linking to Instagram when neither returns posts. See [Maintenance](#maintenance). |
| `PhotoDelivery` | Live | Submits to `/gallery?q=…` and shows the 6 most recent events with real covers from LuxSync. |
| `UplinkTimeline` | Wired, needs content | Horizontal timeline from `curated_images.timeline_pick`; shows `WorkInProgress` while the table has no picks. |
| `UplinkPlaceholder` | Done | Renders the real image when `src` is a URL, otherwise a deterministic gradient card — no broken image paths. |
| `CharacterIndex` | Wired, needs content | Character grid from `characters` + `curated_images` counts; shows `WorkInProgress` while empty. |
| `FeaturedCosplay` | Wired, needs content | Featured masonry grid from `curated_images.featured`; shows `WorkInProgress` while empty. |
| `FanartShowcase` | Live | Human-made fanart / commissioned pieces from `xymiku_site.fanart`, artist credits and contact CTA; intentional empty state until pieces are added. |
| `Footer` | Done | Instagram and Email links, admin link. |

The shared Supabase project currently has the 91 migrated `events` rows but **0
`curated_images` / `characters` rows**, so those three homepage sections render
their work-in-progress state on the live site until populated through `/admin`.
The `fanart` table is additive and needs the updated `supabase/schema.sql`
applied once; until then the build logs a warning and renders the empty wall.

## Data & content pipeline

- **Supabase** — shared `thebooleanjulian` project, schema `xymiku_site` (see `supabase/schema.sql`). Tables:
  - `events` — one row per shoot: date, status, Drive folder id, optional cover file/crop, cached image count.
  - `curated_images` — cross-event picks (`featured`, `timeline_pick`, `portfolio_pick`) referencing Drive file ids.
  - `characters` — character index cards and counts.
  - `fanart` — human-made pieces: title, artist + link, kind (`fanart` / `commission`), year, note, Drive file id or external image URL, crop bias, sort order.
- **LuxSync** — lists a Drive folder's files and serves thumb/full URLs; the site stores no photo bytes itself.
- **Admin dashboard** (`/admin`) — sign in with the admin Supabase Auth account (public sign-ups stay disabled; RLS allows writes only for the `ADMIN_EMAIL` in `supabase/schema.sql`). Manage Events, Curated Images, Characters and Fanart.

## Setup / Quick Start

> **Note:** if your working copy lives under a synced cloud-drive folder
> (Google Drive, OneDrive, etc.), `npm install` can fail or behave
> unreliably there. Clone/copy the project to a local, non-synced path
> first (e.g. `~/dev/xymiku-site`) and develop from there.

```bash
npm install
cp .env.local.example .env.local   # fill in Supabase / LuxSync values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see it. Edit
`app/page.tsx` or any file in `components/` — both hot-reload.

| Script | Purpose |
|---|---|
| `npm run dev` | Start the dev server with hot reload. |
| `npm run build` | Production build (static export, per `next.config.ts`). |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint. |
| `npm run register-event` | Register/update an event row from the CLI (`scripts/register-event.mjs`). |
| `npm run backfill-image-counts` | Refresh cached image counts for existing events. |

## Maintenance

### Instagram feed sources

`lib/instagram.ts` tries two sources, in order, both fetched at build time
only (static export — no server to hit these per-request):

1. **Instagram Graph API** ("Instagram API with Instagram Login"), used
   when `INSTAGRAM_ACCESS_TOKEN` and `INSTAGRAM_BUSINESS_ACCOUNT_ID` are set.
   No item cap — pulls up to 30 posts. This is the intended primary source.
2. **RSS.app JSON feed**, used automatically whenever there's no token or
   the Graph API call fails for any reason. That feed URL is currently
   returning 404 as of 2026-12-19 and needs replacing or upgrading; the
   homepage shows the "SIGNAL OFFLINE" fallback until then.

If neither source returns anything, the section falls back to a
"SIGNAL OFFLINE" card linking to the profile instead of an empty section.

#### Setting up the Graph API token (one-time)

1. xymiku.39's Instagram account must be a **Professional** account
   (Creator or Business) — Instagram app -> Settings -> Account type.
2. Create a Meta app at developers.facebook.com/apps, type **Business**.
3. In the app dashboard, add the **Instagram** product, then go to
   **Instagram -> API setup with Instagram Login**.
4. Click **Generate token**, log in as xymiku.39, authorize. This hands
   you a token valid for **60 days** (no separate long-lived exchange
   needed).
5. Set it as `INSTAGRAM_ACCESS_TOKEN` and `INSTAGRAM_BUSINESS_ACCOUNT_ID`
   in **both**:
   - `.env.local` (local dev)
   - the Cloudflare Workers Build variables for `xymiku-site` (production
     build — required, since Workers Builds runs the actual build that ships)

The token expires every ~60 days. Refreshing is a manual repeat of step 4
(regenerate, then update it in both places above) unless/until that gets
automated.

### Image staleness (either source)

Both sources return temporary, signed CDN URLs for each photo — RSS.app's
expire in roughly 4-5 days; Graph API's `media_url` also expires, on a
similar order. Since this site is a static export (built once, deployed as
flat files, no server), the Instagram section's photos will 404 once their
URLs expire, until the next build re-fetches fresh ones.

`.github/workflows/refresh-instagram-feed.yml` covers this: it pushes an
empty commit daily, which retriggers Cloudflare Workers Builds (redeploy on
push to `master`) and so re-runs the build. No manual action needed as long
as that workflow stays enabled and the repo stays connected in Workers Builds.

### Adding fanart / commissioned pieces

1. Run the updated `supabase/schema.sql` against the shared `thebooleanjulian`
   project's SQL editor (safe to re-run; replace `ADMIN_EMAIL` with the
   existing admin email used by the other policies — the new `fanart` table
   and its "public read"/"admin write" policies are additive).
2. Sign in at `/admin` -> **FANART** tab.
3. Add a piece with a title, artist (plus optional artist URL), kind
   (`fanart` or `commission`), year and one image source:
   - `image_drive_file_id` — a Drive file id LuxSync can serve, or
   - `image_url` — any public HTTPS image URL.
   A Drive id wins if both are set. Optional fields: alt text, caption/note,
   cover crop (`center`/`top`/`bottom`) and sort order (lower first).
4. The homepage picks up the new pieces on the next build/deploy (daily
   refresh, or push to `master`).

## Roadmap

Rough order, subject to change:

- [x] **Real photography** — event covers and curated images render through
      LuxSync; hero uses `public/hero.jpg`. (Populate `curated_images` and
      `characters` in `/admin` to fill the remaining WIP sections.)
- [x] **Real content pipeline** — Supabase `xymiku_site` schema + `/admin` dashboard.
- [x] **Working photo search** — homepage form routes to `/gallery?q=…`;
      gallery filters events live.
- [x] **SEO & metadata** — canonical URLs, Open Graph/Twitter cards, OG image,
      JSON-LD, `robots.txt`, `sitemap.xml`, `noindex` on `/admin`.
- [x] **Accessibility pass** — skip link, focus-visible rings, labelled inputs,
      keyboard-scrollable timeline, Escape-to-close mobile menu, reduced-motion
      handling, screen-reader hints on new-tab links.
- [x] **Fanart & Art Comms section** — homepage showcase, credits/CTA, admin
      panel and `fanart` table in `supabase/schema.sql`. Apply the schema and
      add pieces to go live.
- [ ] **Content fill** — add curated images and characters via `/admin` so the
      timeline, character index and featured grids leave their WIP state.
- [ ] **Instagram source** — configure the Meta Graph API token or replace the
      dead RSS.app feed.
- [~] **Custom domain** — live at `https://xymiku-site.xymiku39.com` via the
      Worker custom domain in `wrangler.jsonc`. Apex `xymiku39.com` still
      redirects to Notion until go-live; when it cuts over, set
      `NEXT_PUBLIC_SITE_URL=https://xymiku39.com` in Workers Builds.
- [ ] **Mobile QA** — verify the HUD layout, waveforms, and horizontal
      timeline scroll on physical devices.
- [ ] **Analytics** (optional) — basic visit/engagement tracking once the
      site is live with real content.

## Changelog

This project follows [Semantic Versioning](https://semver.org/). All notable
changes are recorded below; dates reflect the corresponding commit.

### [Unreleased]

- **2026-12-19 catch-up + fanart section**
  - Added `FanartShowcase` to the homepage plus a `FANART` admin tab and
    `xymiku_site.fanart` table/policies in `supabase/schema.sql`; `getFanart()`
    tolerates the table not being applied yet and renders an intentional empty
    art wall.
  - SEO & metadata: canonical origin (`NEXT_PUBLIC_SITE_URL`), Open Graph and
    Twitter cards with generated `public/og-image.jpg`, JSON-LD (WebSite +
    Person), `app/robots.ts`, `app/sitemap.ts`, per-page metadata for
    `/gallery` and `noindex` admin layout.
  - Accessibility: skip-to-content link, global `:focus-visible` ring, input
    labels, Escape closes mobile menu, decorative HUD panels hidden from screen
    readers, keyboard-focusable timeline region, screen-reader hints on
    new-tab links.
  - Lint fixes: deterministic `AmbientParticles` (no setState-in-effect or
    hydration mismatch), `next/link` for internal navigation in `Header`,
    escaped `//` text in `WorkInProgress`.
  - Dependency refresh: Next 16.5.3, React 19.3.1, Supabase JS 2.120.1,
    Framer Motion 13.5.1, Tailwind 4.3.5, `npm audit fix` (0 vulnerabilities).
  - README refreshed to match the Supabase + LuxSync data pipeline and current
    roadmap state.
  - Attached the `xymiku-site.xymiku39.com` Worker custom domain and made it
    the default canonical origin (`NEXT_PUBLIC_SITE_URL`).

- HUD side panels added to the hero, evolving the cockpit aesthetic
  (capture-module dials, archive signal waveform, live parameter readouts).
- Added `InstagramFeed` between the hero and the photo search, plus a third
  hero CTA linking to it. Now an auto-scrolling marquee of the 6 most
  recent @xymiku.39 posts (photo + caption), fetched at build time from an
  RSS.app JSON feed — see [Maintenance](#maintenance) for the image-staleness
  caveat and the scheduled-rebuild workaround.
- Removed `SystemDiagnostics`, `Portfolio`, `VisualSynthesis`, and
  `MikuSignature` — trimmed the homepage down to the sections above.
- Footer: dropped the Twitter/X button; Instagram and Email now link to
  real destinations instead of `href="#"`.

### 0.1.0 — 2026-09-15

- Initial build: XYMIKU39 visual archive landing page, with all sections
  listed in [Current State](#current-state) built against mock data.
- Static export enabled for Zeabur prebuilt deployment.

## License

This project is dual licensed.

- Community Edition — [GNU Affero General Public License v3 (AGPLv3)](LICENSE). Free to use, modify, and self-host. If you distribute a modified version or run it as a network service, you must make the corresponding source available.
- Commercial License — for organisations that want to embed, modify, or distribute this software without AGPLv3's obligations. See [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md).

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS v4 Documentation](https://tailwindcss.com/docs)
- [Framer Motion Documentation](https://www.framer.com/motion/)

---

<div align="center">
<sub>Built by <a href="https://github.com/TheBooleanJulian">@TheBooleanJulian</a></sub>
</div>
