import { Reveal } from "@/components/Reveal";
import { about, coursework } from "@/content/profile";

export function About() {
  return (
    <section id="about" className="border-b border-line px-5 py-14 sm:px-7 sm:py-[88px]">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <div className="mb-11 max-w-[600px]">
            <p className="mb-2.5 font-mono text-[0.76rem] uppercase tracking-[0.12em] text-muted">
              {about.tag}
            </p>
            <h2 className="font-display text-[1.9rem] font-semibold">{about.heading}</h2>
          </div>
        </Reveal>

        <div className="grid gap-12 sm:grid-cols-[1.2fr_1fr]">
          <Reveal>
            <div>
              {about.paragraphs.map((paragraph, i) => (
                <p key={i} className="mb-4 text-[#c4cdd6]">
                  {paragraph}
                </p>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-[10px] border border-line bg-surface p-[22px]">
              <h3 className="mb-3.5 font-mono text-[0.95rem] uppercase tracking-[0.06em] text-amber">
                Coursework
              </h3>
              <ul>
                {coursework.map((course, i) => (
                  <li
                    key={course.code}
                    className={`py-2.5 text-[0.9rem] text-muted ${i !== 0 ? "border-t border-line" : ""}`}
                  >
                    <span className="mb-0.5 block text-[0.94rem] text-fg">{course.code}</span>
                    {course.title}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
