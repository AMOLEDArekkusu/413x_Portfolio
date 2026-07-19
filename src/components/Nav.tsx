import { profile } from "@/content/profile";

const links = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Elsewhere", href: "#social" },
];

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/82 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-7">
        <a href="#top" className="font-mono text-[0.95rem] tracking-wide text-cyan">
          {profile.handle}
          <span className="text-muted">@{profile.machine}</span>
        </a>

        <ul className="hidden items-center gap-7 text-[0.88rem] text-muted sm:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="transition-colors hover:text-fg">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
