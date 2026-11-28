import { BsBroadcast } from "react-icons/bs";
import { useContent } from "@/content/ContentProvider";

export function PortfolioIcon({ size = 56 }: { size?: number }) {
  const { profile } = useContent();
  return (
    <div
      style={{ width: size, height: size }}
      className="flex shrink-0 flex-col items-center justify-center rounded-md border border-cyan/25 bg-ink shadow-lg"
    >
      <BsBroadcast className="text-cyan-glow" style={{ fontSize: size * 0.34 }} />
      <span
        className="mt-0.5 font-mono font-bold tracking-wide text-cyan-glow/70"
        style={{ fontSize: size * 0.15 }}
      >
        {profile.handle}
      </span>
    </div>
  );
}
