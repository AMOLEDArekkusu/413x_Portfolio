import { tickerWords } from "@/content/profile";

export function Marquee() {
  const words = [...tickerWords, ...tickerWords];

  return (
    <div className="-rotate-1 border-y-2 border-ink bg-ink py-4 text-paper">
      <div className="flex overflow-hidden">
        <div className="animate-marquee flex shrink-0 items-center gap-6 whitespace-nowrap pr-6 font-mono text-sm uppercase tracking-[0.2em] sm:text-base">
          {[...words, ...words].map((word, i) => (
            <span key={`${word}-${i}`} className="flex items-center gap-6">
              {word}
              <span className="text-accent">◆</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
