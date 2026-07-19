import { Reveal } from "@/components/Reveal";
import { profile, socials } from "@/content/profile";

export function Contact() {
  return (
    <section id="contact" className="px-6 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-ink-soft">
            04 — Contact
          </p>
          <h2 className="max-w-3xl font-display text-5xl leading-[1.05] sm:text-7xl">
            Let&rsquo;s make something worth <span className="italic text-accent">sharing.</span>
          </h2>

          <a
            href={`mailto:${profile.email}`}
            className="group mt-10 inline-flex items-center gap-4 rounded-full bg-ink px-8 py-4 font-mono text-sm font-bold uppercase tracking-[0.15em] text-paper transition-colors hover:bg-accent"
          >
            {profile.email}
            <span className="transition-transform group-hover:translate-x-1">↗</span>
          </a>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-16 grid gap-4 border-t border-ink pt-8 sm:grid-cols-2">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                className="group flex items-center justify-between border-b border-line py-4 font-mono text-sm transition-colors hover:border-ink"
              >
                <span className="uppercase tracking-[0.15em] text-ink-soft">{social.label}</span>
                <span className="flex items-center gap-2 font-bold">
                  {social.handle}
                  <span className="transition-transform group-hover:translate-x-1">↗</span>
                </span>
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
