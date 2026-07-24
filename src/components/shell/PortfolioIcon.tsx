import { BsBroadcast } from "react-icons/bs";
import { profile } from "@/content/profile";

export function PortfolioIcon({ size = 56 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="flex shrink-0 flex-col items-center justify-center rounded-[22%] bg-gradient-to-br from-ink to-ink-2 shadow-lg ring-1 ring-black/10"
    >
      <BsBroadcast className="text-cyan-glow" style={{ fontSize: size * 0.34 }} />
      <span
        className="mt-0.5 font-mono font-bold tracking-wide text-white/70"
        style={{ fontSize: size * 0.15 }}
      >
        {profile.handle}
      </span>
    </div>
  );
}
