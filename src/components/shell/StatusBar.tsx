import { BsCloudCheck } from "react-icons/bs";
import { useContent } from "@/content/ContentProvider";

export function StatusBar() {
  const { profile } = useContent();
  return (
    <footer className="hidden h-8 shrink-0 items-center justify-between border-t border-line bg-surface px-6 md:flex">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-muted">
          <BsCloudCheck className="text-[13px] text-cyan" /> System: Operational
        </span>
        <span className="text-[11px] text-muted opacity-30">|</span>
        <span className="font-mono text-[11px] font-medium text-muted">
          {profile.handle}@{profile.machine}
          <span className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 animate-pulse bg-cyan align-middle" />
        </span>
      </div>
      <span className="font-mono text-[11px] font-medium text-muted">Kampar, MY</span>
    </footer>
  );
}
