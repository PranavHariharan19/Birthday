# Birthday Story Website

A desktop-first, single-page birthday story built with React, Vite, GSAP (`ScrollTrigger`), `canvas-confetti`, `page-flip` (`StPageFlip`), and Supabase (free tier).

## Flow & Features

1. **Entrance gate** — Gentle background fireworks, shrinking **No** button (with minimum tappable size and cycling labels), growing/pulsing **Yes** button, `sessionStorage` persistence for `noCount`, celebration confetti burst, and silent Supabase logging (`entrance_attempts`).
2. **Birthday cake** — Illustrated SVG cake with 5 lit candles. Tap or press `Enter`/`Space` to blow out 1–2 random candles with smoke puffs, cake wobble, and vibration feedback. When all candles are out, the stage dims briefly, confetti fires, and photos erupt into a scattered Polaroid layout with a native `<dialog>` lightbox.
3. **Memory timeline** — GSAP `ScrollTrigger` timeline with a scroll-scrubbed progress rail and 3D-flipping Polaroid cards revealing longer stories on the back.
4. **Scrapbook** — Interactive `StPageFlip` book with textured paper, masking tape, ticket stubs, SVG doodle stickers, handwritten notes, mouse/touch corner turning, and Left/Right arrow-key navigation.
5. **Letter** — Sealed envelope with wax seal that opens and unfolds into a typewriter-animated letter (with a **Skip** button and instant reveal when `prefers-reduced-motion` is enabled).
6. **Wish lanterns** — Night sky with twinkling stars where she can send up to 140-character wishes on floating paper lanterns (capped at 15 on-screen at once) backed by a `localStorage`-persisted Supabase retry queue (`wishes`).

Viewports narrower than `900px` display a desktop-only notice (`src/components/DesktopOnlyGate.jsx`).

---

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

With `VITE_DEV_MODE=true` in `.env`, entrance attempts and wishes are logged to the browser console instead of writing to Supabase so local testing never pollutes your live tables.

### Customizing Text & Photos

All user-facing copy and photo references live in `src/content.js`:

1. Place your real photos in `public/photos/` (for example `public/photos/cake-1.jpg`, `public/photos/timeline-1.jpg`, `public/photos/scrap-1.jpg`).
2. Replace the placeholder SVG data URIs in `src/content.js` with those paths (e.g. `src: '/photos/cake-1.jpg'`).
3. Update `entrance`, `cake`, `timeline`, `scrapbook`, `letter.body` (replacing `[MY LETTER TEXT]`), `letter.signOff`, and `lanterns` copy in `src/content.js`.

---

## Backend Setup (Supabase Free Tier)

### 1. Create a Supabase Project

1. Sign in at [supabase.com](https://supabase.com) and click **New project**.
2. Choose your organization, give the project a name, set a database password, pick a region near you, and click **Create new project**.

### 2. Run the SQL Schema

1. In your Supabase project, open **SQL Editor** from the left sidebar and click **New query**.
2. Copy the contents of [`supabase/schema.sql`](supabase/schema.sql) (also shown below) and click **Run**:

```sql
create table if not exists entrance_attempts (
  id uuid primary key default gen_random_uuid(),
  no_count int not null check (no_count >= 0 and no_count <= 1000),
  created_at timestamptz not null default now()
);

create table if not exists wishes (
  id uuid primary key default gen_random_uuid(),
  wish_text text not null check (char_length(wish_text) between 1 and 140),
  created_at timestamptz not null default now()
);

alter table entrance_attempts enable row level security;
alter table wishes enable row level security;

create policy "anon can insert attempts" on entrance_attempts
  for insert to anon with check (true);

create policy "anon can insert wishes" on wishes
  for insert to anon with check (true);
```

> Visitors (`anon` role) have **INSERT-only** access—they cannot `SELECT`, `UPDATE`, or `DELETE` any rows.

### 3. Configure Environment Variables

1. In Supabase, go to **Project Settings → API** (or **Data API** / **API Keys**).
2. Copy your **Project URL** (`VITE_SUPABASE_URL`) and your **anon / publishable** key (`VITE_SUPABASE_ANON_KEY`). Never use the `service_role` secret key in the frontend.
3. Update `.env`:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-publishable-key
VITE_DEV_MODE=false
```

---

## Production Build & Deploying to Cloudflare Pages ($0)

Verify the production bundle builds cleanly locally:

```bash
npm run build
```

Deploy for free on **Cloudflare Pages**:

1. Push this repository to GitHub (or GitLab). Note that `.env` is gitignored and will not be committed.
2. Open the [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select your repository and configure the build settings:
   - **Framework preset**: `Vite` (or `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Under **Environment variables** (for **Production** and **Preview**), add:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon/publishable key
   - `VITE_DEV_MODE` = `false`
5. Click **Save and Deploy**. Cloudflare Pages builds the static bundle and serves it on `*.pages.dev` at $0.

---

## Reading Saved Data in Supabase

Because anonymous visitors have no `SELECT` permission, read her responses directly inside the Supabase Dashboard:

1. Open your Supabase project and click **Table Editor** in the left sidebar.
2. Select **`entrance_attempts`** to see `no_count` (how many times she tapped **No** before tapping **Yes**) and `created_at`.
3. Select **`wishes`** to read every wish (`wish_text`) she launched into the night sky and when it was sent (`created_at`).
