import { Reveal } from "@/components/Reveal";
import { projects } from "@/content/profile";

const statusStyle: Record<string, string> = {
  "In progress": "text-amber border-amber/35 bg-amber/8",
  Complete: "text-cyan border-cyan/35 bg-cyan/8",
  Submitted: "text-cyan border-cyan/35 bg-cyan/8",
};

export function Projects() {
  return (
    <section id="projects" className="border-b border-line px-5 py-14 sm:px-7 sm:py-[88px]">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <div className="mb-11 max-w-[600px]">
            <p className="mb-2.5 font-mono text-[0.76rem] uppercase tracking-[0.12em] text-muted">
              02 — Projects
            </p>
            <h2 className="mb-3 font-display text-[1.9rem] font-semibold">
              What I&rsquo;ve actually shipped.
            </h2>
            <p className="text-[0.98rem] text-muted">
              Research tooling, hackathon builds, and coursework — in roughly the order I built
              them.
            </p>
          </div>
        </Reveal>

        <div className="flex flex-col gap-px overflow-hidden rounded-[10px] border border-line bg-line">
          {projects.map((project, i) => (
            <Reveal key={project.title} delay={i * 0.05}>
              <div className="grid grid-cols-1 gap-5 bg-surface p-5 transition-colors hover:bg-surface-2 sm:grid-cols-[120px_1fr] sm:gap-6 sm:p-[30px_28px]">
                <div className="pt-0.5 font-mono text-[0.72rem] uppercase tracking-[0.05em] text-cyan sm:self-start">
                  {project.tag}
                </div>
                <div>
                  <h3 className="mb-2 text-[1.12rem] font-semibold">{project.title}</h3>
                  <p className="mb-3 text-[0.92rem] text-muted">{project.description}</p>
                  <div className="flex flex-wrap gap-4">
                    {project.pills.map((pill) => (
                      <span
                        key={pill}
                        className="rounded-full border border-line px-[9px] py-[3px] font-mono text-[0.72rem] text-muted"
                      >
                        {pill}
                      </span>
                    ))}
                    <span
                      className={`rounded-full border px-[9px] py-[3px] font-mono text-[0.72rem] ${statusStyle[project.status]}`}
                    >
                      {project.status}
                    </span>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
