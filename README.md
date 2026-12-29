<div align="center">

# 413x Portfolio

**A macOS-inspired animated portfolio — built to impress.**

[![Next.js](https://img.shields.io/badge/Next.js-v16-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Motion](https://img.shields.io/badge/Motion-12.x-purple?logo=framer&logoColor=white)](https://motion.dev/)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)](https://react.dev/)
[![License](https://img.shields.io/badge/License-MIT-green)](./LICENSE)

</div>

---

## 📖 Overview

**413x Portfolio** is a personal portfolio site built with the Next.js App Router. It mimics a macOS-style desktop environment — complete with a menu bar, animated dock, draggable app windows, sidebars, and a dark/light theme toggle — powered by [Motion](https://motion.dev) animations and Tailwind CSS v4.

All personal content — name, bio, coursework, stats, projects, skills, and social links — is stored as one JSON document in Redis and edited through a password-protected **admin portal** at `/admin`, so updating the site needs no code changes or redeploys.

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| [Next.js](https://nextjs.org/) | v16 (App Router) | Framework & routing |
| [React](https://react.dev/) | v19 | UI rendering |
| [TypeScript](https://www.typescriptlang.org/) | v5 | Type safety |
| [Tailwind CSS](https://tailwindcss.com/) | v4 | Utility-first styling |
| [Motion](https://motion.dev/) | v12 | Animations & transitions |
| [React Icons](https://react-icons.github.io/react-icons/) | v5 | Icon library |
| [Google Fonts](https://fonts.google.com/) | — | VT323 (CRT display type) · IBM Plex Mono |

---

## 📁 Project Structure

```
413x_Portfolio/
├── src/
│   ├── app/
│   │   ├── globals.css       # Global styles & Tailwind theme tokens
│   │   ├── layout.tsx        # Root layout & fonts
│   │   ├── (site)/           # Public pages: home + one static URL per section
│   │   ├── sitemap.ts, robots.ts, llms.txt/, og.png/
│   │   ├── admin/            # Admin portal: login, editor, save action
│   │   │   ├── blob/route.ts     # Issues Vercel Blob upload tokens (admin only)
│   │   │   └── upload/route.ts   # Fallback image upload into Redis (no Blob)
│   │   └── media/[id]/       # Serves fallback images stored in Redis
│   ├── components/
│   │   ├── AntennaArray.tsx  # Decorative antenna SVG animation
│   │   ├── shell/            # macOS-style UI shell
│   │   │   ├── MenuBar.tsx             # Top menu bar (clock, theme toggle, battery)
│   │   │   ├── Dock.tsx                # Animated bottom dock
│   │   │   ├── Sidebar.tsx             # Navigation sidebar
│   │   │   ├── TitleBar.tsx            # Window title bar (traffic lights)
│   │   │   ├── StatusBar.tsx           # Bottom status bar
│   │   │   ├── DesktopShortcuts.tsx    # Desktop icons (e.g. "About OS.iso")
│   │   │   ├── FinderWindow.tsx        # Finder-style file browser window
│   │   │   ├── PortfolioApp.tsx        # Main windowed app container
│   │   │   ├── PortfolioIcon.tsx       # Dock icon component
│   │   │   ├── MobileHeader.tsx        # Mobile-only header
│   │   │   ├── HomeScreen.tsx          # Home: mobile app grid / desktop intro card
│   │   │   ├── MobileNav.tsx           # Mobile-only tab bar navigation
│   │   │   ├── MobileStatusBar.tsx     # Mobile-only status bar (clock, signal, battery)
│   │   │   ├── MobileControlCenter.tsx # Mobile-only Control Center overlay
│   │   │   └── tabs.ts                 # Tab/panel definitions
│   │   └── panels/           # Content panels (rendered inside the app window)
│   │       ├── DashboardPanel.tsx   # 🏠 Home / hero dashboard
│   │       ├── AcademicPanel.tsx    # 📚 Coursework & FYP
│   │       ├── ProjectsPanel.tsx    # 🚀 Projects showcase
│   │       ├── SkillsPanel.tsx      # 🧰 Skills & tools
│   │       ├── ExperiencePanel.tsx  # 💼 Work experience
│   │       └── ElsewherePanel.tsx   # 🔗 Social links
│   ├── content/
│   │   ├── types.ts          # Content schema + normalizeContent()
│   │   ├── defaults.ts       # Seed content (used until the first admin save)
│   │   └── ContentProvider.tsx # useContent() hook for components
│   └── lib/
│       ├── store.ts          # Upstash Redis store (content, history, media)
│       ├── auth.ts           # Admin password + signed session cookie
│       ├── files.ts          # Allowed upload types and size limits
│       ├── useTheme.ts       # Dark/light theme hook (persists to localStorage)
│       ├── useClock.ts       # Live clock hook (used in MenuBar)
│       └── initials.ts       # Helper to derive initials from a name
├── public/                   # Static assets
├── next.config.js            # Next.js configuration
├── postcss.config.mjs        # PostCSS / Tailwind v4 config
└── package.json
```

---

## ✏️ Editing Content — Admin Portal

Content is edited in a private admin portal at **`/admin`**, not in code. Saves go live immediately, with no redeploy.

The portal edits:

- 👤 **Profile** — name, alias, handle, machine name, role, intro copy, email
- 📖 **About** — heading and bio paragraphs
- 📚 **Coursework**, 🚀 **Projects** (the first one is featured), 📊 **Stats**
- 💼 **Work Experience**, 🧰 **Skills** (with optional certificate upload), 🔗 **Socials**
- 📎 **Attachments** — certificates and project files such as FYP slides (images, PDF, PPTX up to 50 MB)

It also has drag-free reordering (↑/↓), duplicate/delete, **Ctrl+S** to save, JSON export/import for backups, and **version history** (the last 20 saves can be loaded back and re-saved).

### Environment variables

| Variable | Required | Source |
|---|---|---|
| `ADMIN_PASSWORD` | Yes | You choose it. Use a long random value. |
| `ADMIN_SESSION_SECRET` | No | A long random string that signs the session cookie. Without it, a value derived from the password is used. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Yes, to save | Added by Vercel when you connect Upstash for Redis (step 1). |
| `BLOB_READ_WRITE_TOKEN` | No | Added by Vercel when you connect a Blob store (step 2). Without it, uploads are limited to images ≤ 3 MB stored in Redis. |

Generate random values with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Setup (one time)

1. **Connect Redis (content storage).** In your Vercel project, open **Storage → Create Database → Upstash → Upstash for Redis**.
   - Choose **Upstash**, not the provider listed as "Redis". That one gives a `REDIS_URL` connection string, but this app uses Upstash's REST API.
   - The **Free** plan is enough. Leave **Eviction** off: with eviction on, Upstash can delete your content when the database fills up.
   - When you connect it to the project, type **`KV`** in the **Custom Prefix** box. The grey "STORAGE" text is only a placeholder, and the app reads `KV_REST_API_URL` / `KV_REST_API_TOKEN`.
2. **Connect Blob (file uploads, optional).** Open **Storage → Create Database → Blob**.
   - Set **Access** to **Public**. Uploads are made with `access: "public"`, and visitors open the files by URL. A private store rejects them.
   - Tick **Add a read-write token env var to this connection**. Without it, `BLOB_READ_WRITE_TOKEN` is not created.
3. **Set the admin password.** In the project, go to **Settings → Environment Variables** and add `ADMIN_PASSWORD` and, optionally, `ADMIN_SESSION_SECRET`. Use type **Secret** and the environments **Production and Preview**. Use the project's settings page (`/<project>/settings/environment-variables`), not the account-wide one.
4. **Deploy by pushing to `main`.** Vercel builds the new commit with the current variables. Don't use **Redeploy** in the dashboard for this: it rebuilds the *old* deployment's code, which won't contain any code you haven't pushed yet.
5. Open `https://<your-site>/admin`, sign in, and press **Save** once. That copies the seed content into the database.

### Local development

Create `.env.local` in the project root. Git already ignores it.

```bash
ADMIN_PASSWORD=choose-a-long-password
ADMIN_SESSION_SECRET=long-random-string

KV_REST_API_URL="https://xxxx.upstash.io"
KV_REST_API_TOKEN="xxxx"

BLOB_READ_WRITE_TOKEN="vercel_blob_rw_xxxx"
```

To get the Redis and Blob values, open each store in the Vercel dashboard, go to its **.env.local** tab, click **Show secret**, then **Copy Snippet**. Restart `npm run dev` after editing the file.

> [!WARNING]
> `vercel env pull .env.local` **overwrites** the whole file, including your local admin password. Pull into a separate file instead and copy across the lines you need:
>
> ```bash
> vercel env pull .env.vercel --environment=production
> ```
>
> Variables marked *Sensitive* / *Secret* come down empty. Copy those from the dashboard instead.

> [!NOTE]
> Local development uses the **same** Redis database and Blob store as production, so saving from `localhost:3000/admin` changes the live site.

> [!NOTE]
> Without a database, the site renders the seed content in `src/content/defaults.ts` and the admin portal is read-only. After the first save, that file is only a fallback.

**Rotating secrets:** **Rotate Upstash Secrets** (Settings → Environment Variables) issues new Redis tokens and immediately invalidates the old ones. Only use it if a token leaks. Afterwards, update `.env.local` and push or redeploy.

**Security:** there is one password, stored only as a server env var. Sessions are HttpOnly, `SameSite=Strict` cookies signed with HMAC and valid for 7 days. Login is limited to 10 attempts per 15 minutes per IP. `/admin` is marked `noindex`. Changing `ADMIN_PASSWORD` signs out every session.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- [npm](https://www.npmjs.com/) (bundled with Node.js)

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/AMOLEDArekkusu/413x_Portfolio.git
cd 413x_Portfolio

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts local development server with hot reload |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Serves the production build locally |
| `npm run lint` | Runs ESLint across the codebase |

---

## ☁️ Deployment

This is a standard Next.js app — **Vercel** is the recommended platform and requires zero extra configuration.

### Option A — Vercel Dashboard *(Recommended)*

1. Push this repository to GitHub (or it's already there).
2. Go to [vercel.com/new](https://vercel.com/new), sign in, and import your GitHub repository.
3. Keep all defaults (Framework Preset: **Next.js**) and click **Deploy**.
4. Every push to `main` will trigger an automatic redeployment.

### Option B — Vercel CLI

```bash
# Install the Vercel CLI globally
npm i -g vercel

# Authenticate
vercel login

# Deploy (follow the interactive prompts on first run)
vercel

# Promote to production
vercel --prod
```

---

## 📄 License

This project is licensed under the [MIT License](./LICENSE).

---

<div align="center">

Made with ❤️ by **413x**

</div>
