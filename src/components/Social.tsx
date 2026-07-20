import { BsEnvelope, BsGithub, BsInstagram, BsLinkedin } from "react-icons/bs";
import { IconType } from "react-icons";
import { Reveal } from "@/components/Reveal";
import { socials } from "@/content/profile";

const iconMap: Record<string, IconType> = {
  "[gh]": BsGithub,
  "[in]": BsLinkedin,
  "[ig]": BsInstagram,
  "[@]": BsEnvelope,
};

export function Social() {
  return (
    <section id="social" className="px-5 py-14 sm:px-7 sm:py-[88px]">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <div className="mb-11 max-w-[600px]">
            <p className="mb-2.5 font-mono text-[0.76rem] uppercase tracking-[0.12em] text-muted">
              04 — Elsewhere
            </p>
            <h2 className="mb-3 font-display text-[1.9rem] font-semibold">
              Find me on the network.
            </h2>
            <p className="text-[0.98rem] text-muted">
              Swap these placeholder links for your real profile URLs before you publish.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {socials.map((social, i) => (
            <Reveal key={social.name} delay={i * 0.05}>
              <a
                href={social.href}
                target={social.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="group flex h-full flex-col gap-2.5 rounded-[10px] border border-line bg-surface p-[22px_18px] transition-all hover:-translate-y-0.5 hover:border-cyan"
              >
                <div className="text-[1.4rem] text-cyan">
                  {(() => { const Icon = iconMap[social.icon]; return Icon ? <Icon /> : social.icon; })()}
                </div>
                <div className="text-base font-semibold">{social.name}</div>
                <div className="w-full break-all font-mono text-[0.84rem] text-muted">{social.handle}</div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
