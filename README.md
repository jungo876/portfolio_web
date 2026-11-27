# Portfolio — Next.js + admin panel

A dark, animated developer portfolio with a built-in admin panel. Edit your profile, college, projects, skills, experience and achievements at `/admin`, and the live site updates the moment you hit **Save**. No code changes needed.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Lenis smooth scroll · Zod · Upstash Redis · Vercel Blob

## Features

- **Cinematic scrolling:** intro loader, smooth inertia scroll, word-by-word heading reveals, scroll-lit bio text, a hero that zooms out as you scroll, sticky stacking project cards, a pinned horizontal achievements reel, a self-drawing timeline, velocity marquees, a magnetic custom cursor and count-up stats.
- **Interactive particle hero,** typing roles, a 3D-tilt terminal card and a `Ctrl + K` command palette.
- **Upcoming achievements** show a live countdown. Flip them to "achieved" when you get there.
- **Project pages** at `/projects/your-project`, with generated cover art when you don't upload an image.
- **Admin panel** (`/admin`): password login, image and résumé uploads, reordering, five accent colours, section on/off switches, SEO fields, JSON backup/restore, and `Ctrl + S` to save.
- **SEO:** metadata, auto-generated social share image, `sitemap.xml` and `robots.txt`.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. The admin panel is at http://localhost:3000/admin, and its password is `ADMIN_PASSWORD` in `.env.local` (copy `.env.example` if you don't have one).

Locally, everything you save goes to `data/content.json` and uploads go to `public/uploads/`, so no database is needed.

## Deploy to Vercel (free)

1. **Import the repo:** go to [vercel.com/new](https://vercel.com/new), sign in with GitHub and import this repository. Keep the defaults and click **Deploy**.
2. **Set the admin password:** Project → **Settings → Environment Variables**, then add:
   - `ADMIN_PASSWORD`: a long password only you know
   - `AUTH_SECRET`: a random string (run `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`)
3. **Add a free database for your content:** Project → **Storage → Create Database → Upstash for Redis** (free plan). Connect it to the project for all environments. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically.
4. **Add free file storage for uploads:** Project → **Storage → Create → Blob**, then connect it to the project. This adds `BLOB_READ_WRITE_TOKEN`.
5. **Redeploy:** Project → **Deployments** → ⋯ on the latest one → **Redeploy**.
6. Open `https://your-project.vercel.app/admin`, log in and make it yours.

> If you set a custom prefix when connecting Redis, rename the variables to `KV_REST_API_URL` / `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`).

Want a custom domain? Project → **Settings → Domains**.

### Moving local edits to the live site

In the local admin, go to **Settings → Export JSON**, then on the live admin use **Settings → Import JSON** and press **Save**.

## Project structure

```
src/
  app/
    (site)/            public pages: home + /projects/[slug]
    admin/             admin page + server actions (login, save, reset)
    api/upload/        image/PDF upload endpoint (admin only)
    opengraph-image.tsx, sitemap.ts, robots.ts
  components/
    site/              sections, animations (motion.tsx), cursor, preloader, command palette
    admin/             dashboard, editors, form fields
  lib/
    schema.ts          content shape and validation (Zod)
    seed.ts            demo content shown before you save your own
    store.ts           storage: Upstash Redis → local JSON file → demo content
    content.ts         cached content for the public site
    auth.ts            password check + signed session cookie
```

## How saving works

The public site is prerendered and cached for speed. When you save in the admin panel, the content is validated, written to Redis (or `data/content.json` locally), and the cache is refreshed with `updateTag`. Visitors see the new version straight away, with no redeploy needed.
