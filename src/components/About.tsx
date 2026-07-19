import { Reveal } from "@/components/Reveal";
import { profile } from "@/content/profile";

const facts = [
  { label: "Role", value: profile.role },
  { label: "School", value: profile.school },
  { label: "Location", value: profile.location },
  { label: "Pronouns", value: profile.pronouns },
];

export function About() {
  return (
    <section id="about" className="px-6 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <Reveal>
          <div className="relative aspect-[4/5] w-full max-w-sm rounded-[2rem] border-2 border-ink bg-ink text-paper">
            <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
              <span className="font-display text-8xl italic">{profile.avatarInitials}</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/60">
                Swap this block for a photo
              </span>
            </div>
            <div className="absolute -bottom-5 -left-5 rotate-[-8deg] rounded-full bg-lime px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.15em] text-ink shadow-[3px_3px_0_var(--ink)]">
              {profile.pronouns}
            </div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-ink-soft">
              01 — About
            </p>
            <h2 className="max-w-2xl font-display text-4xl leading-[1.08] sm:text-5xl">
              A student who treats the feed like a design system, not an accident.
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mt-6 max-w-xl font-mono text-sm leading-relaxed text-ink-soft sm:text-base">
              {profile.bio}
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <dl className="mt-10 grid gap-x-8 gap-y-4 border-t border-ink pt-6 sm:grid-cols-2">
              {facts.map((fact) => (
                <div key={fact.label} className="flex items-baseline justify-between gap-4 border-b border-line pb-2">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.15em] text-ink-soft">
                    {fact.label}
                  </dt>
                  <dd className="font-mono text-sm font-bold">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
