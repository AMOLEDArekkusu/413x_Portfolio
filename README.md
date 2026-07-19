<div align="center">

# 413x Portfolio

**A modern, animated personal portfolio — built to impress.**

[![Next.js](https://img.shields.io/badge/Next.js-v16-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Motion](https://img.shields.io/badge/Motion-12.x-purple?logo=framer&logoColor=white)](https://motion.dev/)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)](https://react.dev/)
[![License](https://img.shields.io/badge/License-MIT-green)](./LICENSE)

</div>

---

## 📖 Overview

**413x Portfolio** is a student developer portfolio site built with the Next.js App Router. It features smooth page animations powered by [Motion](https://motion.dev), a fully typed content layer in TypeScript, and utility-first styling with Tailwind CSS v4.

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

---

## 📁 Project Structure

```
413x_Portfolio/
├── src/
│   ├── app/            # Next.js App Router pages & layouts
│   ├── components/     # Reusable UI components (Nav, Social, etc.)
│   └── content/
│       └── profile.ts  # ⭐ Single source of truth for all content
├── public/             # Static assets
├── next.config.js      # Next.js configuration
└── package.json
```

---

## ✏️ Editing Content

All personal content lives in **one file**:

```
src/content/profile.ts
```

Edit this file and the entire site updates automatically. The file controls:

- 👤 **Name & Bio** — Your display name and personal introduction
- 📚 **Coursework** — Relevant courses or certifications
- 📊 **Stats** — Key metrics or highlights
- 🚀 **Projects** — Showcase your work
- 🧰 **Skills** — Technologies and tools
- 🔗 **Social Links** — Links to your profiles

> [!IMPORTANT]
> The `socials` array in `profile.ts` contains **placeholder URLs**. Replace them with your real profile links and email address before publishing.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- [npm](https://www.npmjs.com/) (bundled with Node.js)

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>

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

1. Push this repository to GitHub (see [Pushing to GitHub](#-pushing-to-github) below).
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

## 🔗 Pushing to GitHub

If you haven't linked a remote repository yet:

```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

---

## 📄 License

This project is licensed under the [MIT License](./LICENSE).

---

<div align="center">

Made with ❤️ by **413x**

</div>
