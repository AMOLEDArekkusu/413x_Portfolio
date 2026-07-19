import { Reveal } from "@/components/Reveal";
import { skillGroups } from "@/content/profile";

export function Skills() {
  return (
    <section id="skills" className="border-b border-line px-5 py-14 sm:px-7 sm:py-[88px]">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <div className="mb-11 max-w-[600px]">
            <p className="mb-2.5 font-mono text-[0.76rem] uppercase tracking-[0.12em] text-muted">
              03 — Skills
            </p>
            <h2 className="font-display text-[1.9rem] font-semibold">The toolbox.</h2>
          </div>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((group, i) => (
            <Reveal key={group.category} delay={i * 0.08}>
              <div className="rounded-[10px] border border-line bg-surface p-5">
                <h4 className="mb-3 font-mono text-[0.82rem] uppercase tracking-[0.08em] text-amber">
                  {group.category}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-md bg-surface-2 px-2.5 py-1.5 text-[0.82rem]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
