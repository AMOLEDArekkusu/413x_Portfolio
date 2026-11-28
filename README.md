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

All personal content — name, bio, coursework, stats, projects, skills, and social links — is centralized in a **single configuration file**, making customization fast and straightforward.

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
│   │   ├── layout.tsx        # Root layout, fonts & metadata
│   │   └── page.tsx          # Entry page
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
│   │   │   ├── MobileHome.tsx          # Mobile-only home screen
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
- 💼 **Work Experience**, 🧰 **Skills** (with optional certificate image upload), 🔗 **Socials**

It also has drag-free reordering (↑/↓), duplicate/delete, **Ctrl+S** to save, JSON export/import for backups, and **version history** (the last 20 saves can be loaded back and re-saved).

### Setup (one time)

1. **Connect a database.** In your Vercel project, open **Storage → Create Database → Upstash for Redis** (the free plan is fine) and connect it to the project. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you.
2. **Set an admin password.** Under **Settings → Environment Variables**, add `ADMIN_PASSWORD` (use a long random value). You can also add `ADMIN_SESSION_SECRET`. If you set it, sessions are signed with that secret instead of a value derived from the password.
3. Redeploy, open `https://<your-site>/admin`, sign in, and press **Save** once. That copies the seed content into the database.

For local development, create `.env.local`:

```bash
ADMIN_PASSWORD=choose-a-long-password
KV_REST_API_URL=https://xxxx.upstash.io
KV_REST_API_TOKEN=xxxx
```

(`vercel env pull .env.local` fetches these values automatically.)

> [!NOTE]
> Without a database, the site renders the seed content in `src/content/defaults.ts` and the admin portal is read-only. After the first save, that file is only a fallback.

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
