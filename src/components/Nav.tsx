"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/profile";

const links = [
  { label: "About", href: "#about" },
  { label: "Focus", href: "#focus" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 font-mono transition-shadow ${
        scrolled ? "shadow-[0_1px_0_var(--line)] bg-paper/90 backdrop-blur" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-10">
        <a
          href="#top"
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-ink text-[10px]">
            {profile.avatarInitials}
          </span>
          <span className="hidden sm:inline">{profile.name}</span>
        </a>

        <ul className="hidden items-center gap-8 text-xs uppercase tracking-[0.2em] md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="relative pb-1 transition-colors hover:text-accent-2 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-accent-2 after:transition-transform hover:after:scale-x-100"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href={`mailto:${profile.email}`}
          className="rounded-full bg-ink px-4 py-2 text-[11px] font-bold uppercase tracking-[0.15em] text-paper transition-colors hover:bg-accent"
        >
          Say hi ↗
        </a>
      </nav>
    </header>
  );
}
