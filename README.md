# Exposphere Web — Public Website

The public-facing ExpoSphere website.

Built with Next.js 16, React 19, TypeScript and Tailwind CSS 4. Part of the ExpoSphere workspace, alongside
the admin application (`Exposphere-Admin`, port 3001) and the Spring Boot API (`Exposphere-Backend-Java`, port 8080).

> Next.js 16 differs from earlier versions. Before changing Next.js code, read the bundled guides in
> `node_modules/next/dist/docs/` (see `AGENTS.md`).

## Prerequisites

- Node.js 24 LTS (24.15 or later in the 24 line); npm comes with it.

## Install

```powershell
npm install
```

## Run

```powershell
npm run dev
```

Opens on http://localhost:3000. The port is set in the `dev` and `start` scripts in `package.json`.

## Configuration

Copy `.env.example` to `.env.local` (git-ignored) before the first run:

```powershell
Copy-Item .env.example .env.local
```

| Variable | Example | Required | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:8080` | Yes | Backend base URL (no trailing slash, no `/api/v1`). Built into the browser bundle: never put secrets in `NEXT_PUBLIC_` variables. |
| `NEXT_PUBLIC_ENQUIRIES_ENABLED` | `false` | No | `true` sends the contact form to the backend (`POST /api/v1/enquiries`, which needs `ENQUIRIES_ENABLED=true` there), shows the consent box, keeps a draft for the tab, opens `/contact/thank-you` and publishes `/privacy` and `/terms`. A production build stops while the Privacy Policy is still a draft (except a password-protected demo, next row). |
| `DEMO_ALLOW_DRAFT_POLICY` | (unset) | No | **Hosted demo only.** `true` lets a production build collect test enquiries while the Privacy Policy is still a draft, but only when `SITE_PASSWORD` is also set (the whole site is private). The Privacy Policy page keeps its "Draft – needs legal review" notice. Server-side only; never set for the real launch. |
| `OUR_WORK_MIN_PROJECTS` | `3` | No | Published projects needed before Our Work goes live (page, navigation, CTAs, homepage Featured Work). Default 3 (Q-5.0-3). Server-side only. |
| `GALLERY_MIN_IMAGES` | `12` | No | Published images needed before the Gallery goes live. Default 12. Server-side only. |
| `SITE_PASSWORD` / `SITE_USERNAME` | (unset) / `demo` | No | **Hosted demo only.** With a password set, every page asks for this username and password (browser login box) and every response is marked noindex. Server-side only; never set for the real launch. |
| `NEXT_PUBLIC_SHOW_SAMPLE_CONTENT` | `false` | No | **Hosted demo only.** `true` keeps the fictional sample content, with its "Sample content" / "Sample image" badges, in a production build. Never set for the real launch. |

They are read only in [`src/lib/config.ts`](src/lib/config.ts) (thresholds via `src/lib/work.ts` / `gallery.ts`); a missing or invalid value gives a clear error.
API calls go through [`src/lib/api.ts`](src/lib/api.ts) (`apiGet`, `apiPost`): it never throws for network or server problems and returns friendly messages, never backend details. The foundation page shows the live backend status (temporary, until the Phase 2 homepage).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build on port 3000 |
| `npm run lint` | ESLint |
| `npm test` | Unit tests once (Vitest + React Testing Library) |
| `npm run test:watch` | Unit tests in watch mode |
| `npm run test:e2e` | End-to-end tests (Playwright) against a production build on port 3000 |

Unit tests sit next to the code they test, named `*.test.tsx`. End-to-end tests are in `e2e/`.

### End-to-end tests (Playwright)

One-time setup after `npm ci`: download the test browser with `npx playwright install chromium`.

`npm run test:e2e` builds the app, starts it on port 3000 (stop any dev server first) and runs `e2e/*.spec.ts` at
desktop (1440), tablet (768) and mobile (375) widths. Since 5.4 the build reads Our Work from a backend: the E2E
backend `E2E_API_BASE_URL` (default `http://localhost:8081`, as for the admin app; started with
`CONTENT_SHOW_PLACEHOLDERS=true`). Before the build, `e2e/content-setup.mts` creates three published test projects,
one draft and 28 published gallery images there ("Web E2E …", plain-colour test images) with the fake ADMIN account from the admin app's git-ignored
`.env.e2e.local`; the global teardown deletes them. Without that file the Our Work and Gallery tests are skipped. Accessibility is scanned with `@axe-core/playwright`
(WCAG 2.2 AA tags). Reports and traces of failed tests go to `test-results/` (git-ignored).

Optional runs (PowerShell: set the variable first, e.g. `$env:E2E_EDGE=1; npx playwright test`):
- `E2E_EDGE=1` also runs the suite in the installed Microsoft Edge (`edge-desktop`, `edge-mobile`); no download.
- `E2E_PERF=1 npx playwright test e2e/perf.spec.ts --project=desktop` prints indicative LCP, CLS and blocking time
  for four pages, mobile (slowed CPU and network) and desktop. Not a Lighthouse replacement (Phase 6).
- `E2E_SLOW=1 npx playwright test e2e/our-work-refresh.spec.ts --project=desktop` (about 6 minutes, on its own):
  a project unpublished in the admin disappears from the website after the 5-minute refresh.

### Phase 3 full flow (real backend and database)

`npx playwright test -c playwright.fullflow.config.ts` starts the backend (`ENQUIRIES_ENABLED=true`, needs its `.env`)
and the development server (`NEXT_PUBLIC_ENQUIRIES_ENABLED=true`), then sends fake enquiries ("E2E Test",
example.com) to the **development database** `exposphere`: success after a too-fast retry, script/SQL-looking text,
backend unreachable then retry, the rate limit, and cross-origin protection. Ports 3000 and 8080 must be free.
References go to `test-results/fullflow-references.txt`. The default `npm run test:e2e` keeps the switch off.

## Our Work (5.4)

- `/our-work` and `/our-work/[slug]` are generated from the backend's public API (`src/lib/work.ts`) and refresh at
  most every **5 minutes**. **`npm run build` needs the backend running** at `NEXT_PUBLIC_API_BASE_URL`; without it the
  build stops with "The content API (…) could not be reached for the Our Work pages." If the backend fails later, the
  last good pages keep being served.
- Placeholder projects (the development seed) show a "Sample" badge in development and never appear in a production
  build. Category filters appear from 9 published projects with at least 2 categories of 3 or more; pages of 12.
- `/preview/our-work/[slug]?token=…` shows a draft for a signed 30-minute link from the admin ("Preview on the
  website"), with a banner, never cached or indexed.
- Project images come from the backend's `/media/` files through the Next.js image optimiser (AVIF / WebP). Only that
  origin is allowed; for a backend on this computer (`localhost`) the optimiser may fetch from the local network
  (`src/lib/image-config.ts`), never for a hosted backend.

## Gallery (5.5)

- `/gallery` reads published images from the same API (`src/lib/gallery.ts`) with the same 5-minute refresh, fallback
  and placeholder rules. It is a 404 until **12** images are published (Our Work: 3). Highlights (featured images) lead
  the unfiltered page; filters follow the Our Work rule, counted on images; 24 images, then "Load more" (`?count=`, a
  plain link without JavaScript).
- The lightbox (`src/components/gallery/Lightbox.tsx`, native `<dialog>`) is shared with the case-study gallery:
  previous / next by buttons, arrow keys and swipe, Escape / Close / a click beside the image, focus back on the
  thumbnail, `?image=<id>` to share one image. No custom zoom; touch screens pinch-zoom.
- Showreel: set `showreel` in `src/content/gallery.ts` to an approved YouTube video id from the official channel. The
  player (`youtube-nocookie.com`) loads only after a click, captions on, no autoplay. `null` (now) hides the section.

## Connected journeys (5.6)

- Navigation follows the published content: `siteReadiness()` (`src/lib/readiness.ts`) adds `ourWork` / `gallery` to
  the `pageReady` flags from the thresholds above. The site layout, the 404 page and the pages with CTAs read it, so
  Our Work and Gallery links (header, mobile menu, footer), "Explore Our Work" (homepage hero, closing CTAs) and
  "View Our Work" (contact page) appear only while the destination is live (within the 5-minute refresh).
- Homepage Featured Work: one featured project (16:9) and up to four more (4:3), other featured projects first, then
  the manual order; shown only while Our Work is live and a project is featured.
- Service pages list up to 3 relevant published projects (the project's category or its listed services); case
  studies always link their category's service first.
- Discuss Your Event on a case study opens `/contact?service=…&project=<slug>`: the form shows "About: <project>"
  (removable) and sends the slug as `contextProject`; the backend keeps it only for a published project, and staff
  see "Came from" on the enquiry.
- No FAQ page: built only once genuine FAQ content is supplied (Q-5.6-2).

## Site content and navigation

- `src/content/site.ts`: company name, tagline, contact details, social links.
- `src/content/services.ts`: the service catalogue (names, slugs, order).
- `src/content/navigation.ts`: `pageReady` flags for the fixed pages. Header, footer and CTAs only link to pages whose
  flag is `true`; Our Work and Gallery come from the published content (see above). `HOME_HEADER_TRANSPARENT` turns on the transparent homepage
  header once a dark-background logo exists.
- The public shell (skip link, header, footer) is `src/app/(site)/layout.tsx`; the dev-only `/design-system` page
  sits outside it.

## Styling and design tokens

- Brand tokens live in [`src/styles/tokens.css`](src/styles/tokens.css) (Tailwind 4 `@theme`), imported by `src/app/globals.css`.
  Use the utilities they create: `bg-midnight`, `text-gold-dark`, `text-hero` … `text-label`, `font-heading`,
  `rounded-control` / `rounded-card` / `rounded-feature`, `shadow-card` / `shadow-raised`, `max-w-content`,
  `px-site`, `py-section`, `gap-card`.
- **This file is the master copy.** `exposphere-admin/src/styles/tokens.css` must stay identical: change it here, then copy it.
- Colour rules (checked by `tokens.test.ts`): Champagne Gold is never text on white/ivory (use `gold-dark`); secondary
  text uses `slate` on white, `slate-on-light` on ivory, `slate-on-dark` on navy.
- Mark dark sections with `data-surface="dark"` so keyboard focus rings switch from navy to gold.
- Fonts: Manrope (headings) and Inter (body) via `next/font/google`, self-hosted at build time (the first build needs internet).
- No dark mode. Animations and transitions are switched off for users who prefer reduced motion.
- **Preview:** run `npm run dev` and open http://localhost:3000/design-system (development only; 404 in production builds).

## UI components

Reusable building blocks in [`src/components/ui`](src/components/ui), imported from `@/components/ui`. Each has a test
file next to it, and all are shown on the `/design-system` preview page.

| Component | Use |
|---|---|
| `Button` | `variant`: `primary` (gold, default) · `secondary` (navy outline) · `dark` (navy filled, light surfaces only) · `text`. Pass `href` to render a link. `tone="dark"` on navy. Optional decorative `arrow`. 48px tall. |
| `Container` | Centres content at 1280px with site padding. `as="main"` etc. |
| `Section` | `tone`: `white` · `ivory` · `midnight` · `deep-navy`. Dark tones set `data-surface="dark"` (light text, gold focus ring). |
| `Heading` | `level` 1–4 (the HTML tag) and optional `size` (`hero`, `page`, `section`, `h3`, `h4`) kept separate. |
| `Text` | `size`: `lg` · `base` · `sm` · `label`; `tone="muted"` picks the accessible slate shade for the surface; `measure` limits line length. |
| `TextField`, `TextArea` | Visible `label`, `required` marker, `hint`, `error` (text + icon, `aria-invalid`, `aria-describedby`). |
| `Spinner` | Loading indicator announced as "Loading" (custom `label`). |
| `Icon` | Lucide icon at `sm` 16 · `md` 20 · `lg` 24px; decorative unless given a `label`. |

Rules: no hover-only behaviour; keyboard focus always visible; errors never shown by colour alone.
