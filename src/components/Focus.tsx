import { Reveal } from "@/components/Reveal";
import { focusAreas } from "@/content/profile";

export function Focus() {
  return (
    <section id="focus" className="px-6 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6 border-b border-ink pb-6">
            <div>
              <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-ink-soft">
                02 — Focus
              </p>
              <h2 className="max-w-xl font-display text-4xl leading-[1.08] sm:text-5xl">
                Four things I actually spend my time on.
              </h2>
            </div>
            <p className="max-w-xs font-mono text-sm text-ink-soft">
              Not a skills cloud — this is what shows up in the work below.
            </p>
          </div>
        </Reveal>

        <div>
          {focusAreas.map((area, i) => (
            <Reveal key={area.number} delay={i * 0.06}>
              <div className="group grid grid-cols-[auto_1fr] items-start gap-6 border-b border-line py-8 transition-colors hover:bg-paper-2 sm:grid-cols-[80px_1fr_1.1fr] sm:items-center sm:gap-10 sm:px-4">
                <span className="font-mono text-sm text-ink-soft">{area.number}</span>
                <h3 className="font-display text-2xl transition-colors group-hover:text-accent sm:text-3xl">
                  {area.title}
                </h3>
                <p className="col-span-2 mt-3 max-w-md font-mono text-sm leading-relaxed text-ink-soft sm:col-span-1 sm:mt-0">
                  {area.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
