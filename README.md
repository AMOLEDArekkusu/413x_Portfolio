# 413x Portfolio

A student portfolio site built with Next.js (App Router), TypeScript, Tailwind CSS v4, and [Motion](https://motion.dev) for animation.

## Editing content

All copy — name, bio, socials, stats, focus areas, and the work/content grid — lives in one file:

```
src/content/profile.ts
```

Edit that file and the whole site updates. Swap the initials block in `src/components/About.tsx` for a real photo by replacing it with an `<Image />` from `next/image`.

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploying to Vercel

This is a standard Next.js app, so Vercel needs no extra config.

**Option A — via the dashboard (no CLI login needed):**
1. Push this repo to GitHub (see below).
2. Go to https://vercel.com/new, sign in, and import the GitHub repo.
3. Leave the defaults (Framework Preset: Next.js) and click **Deploy**.
4. Every push to `main` redeploys automatically.

**Option B — via the CLI:**
```bash
npm i -g vercel
vercel login
vercel        # first deploy, follow the prompts
vercel --prod # promote to production
```

### Pushing this repo to GitHub

```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
