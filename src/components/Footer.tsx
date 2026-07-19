import { profile } from "@/content/profile";

export function Footer() {
  return (
    <footer className="border-t-2 border-ink px-6 py-8 sm:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-ink-soft sm:flex-row sm:items-center sm:justify-between">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span>Built with Next.js · Deployed on Vercel</span>
      </div>
    </footer>
  );
}
