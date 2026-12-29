"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BsThreeDots, BsX } from "react-icons/bs";
import { TabLink } from "@/components/shell/TabLink";
import { MOBILE_OVERFLOW, MOBILE_PRIMARY, tabDef, type TabId } from "@/components/shell/tabs";

/**
 * Single-row iOS-style tab bar: four primary tabs + "More" (bottom sheet).
 * Every target is ≥ 48px tall and sits in the thumb zone.
 */
export function MobileNav({ activeTab }: { activeTab: TabId }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const overflowActive = MOBILE_OVERFLOW.includes(activeTab);

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMoreOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);

  const closeMore = () => setMoreOpen(false);

  return (
    <>
      <nav
        aria-label="Sections"
        className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-line bg-surface/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        {MOBILE_PRIMARY.map((id) => (
          <NavButton key={id} id={id} active={id === activeTab} onClick={closeMore} />
        ))}
        <button
          onClick={() => setMoreOpen((o) => !o)}
          aria-expanded={moreOpen}
          aria-haspopup="dialog"
          className={`relative flex min-h-14 flex-col items-center justify-center gap-1 transition-transform active:scale-90 ${
            overflowActive || moreOpen ? "text-cyan" : "text-muted"
          }`}
        >
          {overflowActive && <ActiveBar />}
          <BsThreeDots className="text-[20px]" />
          <span className="font-mono text-[10.5px] font-medium">
            {overflowActive ? tabDef(activeTab).shortLabel ?? tabDef(activeTab).label : "More"}
          </span>
        </button>
      </nav>

      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMoreOpen(false)}
              className="fixed inset-0 z-[45] bg-black/40 md:hidden"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="More sections"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 320 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => info.offset.y > 80 && setMoreOpen(false)}
              className="fixed inset-x-0 bottom-0 z-[46] rounded-t-xl border-t border-line bg-surface px-4 pb-[calc(5rem+env(safe-area-inset-bottom))] pt-2 shadow-2xl md:hidden"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" aria-hidden />
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted">More sections</span>
                <button
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close"
                  className="-mr-2 flex h-11 w-11 items-center justify-center text-xl text-muted"
                >
                  <BsX />
                </button>
              </div>
              <ul className="flex flex-col gap-1">
                {MOBILE_OVERFLOW.map((id) => {
                  const t = tabDef(id);
                  const Icon = t.icon;
                  const active = id === activeTab;
                  return (
                    <li key={id}>
                      <TabLink
                        tab={id}
                        onClick={closeMore}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-12 w-full items-center gap-3 rounded-md border px-3 text-left transition-colors active:bg-surface-2 ${
                          active ? "border-cyan/40 bg-cyan/8 text-cyan" : "border-transparent text-fg"
                        }`}
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface-2 text-[16px]">
                          <Icon />
                        </span>
                        <span className="text-[15px] font-semibold">{t.label}</span>
                      </TabLink>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function ActiveBar() {
  return <span aria-hidden className="absolute inset-x-4 top-0 h-[2px] rounded-full bg-cyan" />;
}

function NavButton({ id, active, onClick }: { id: TabId; active: boolean; onClick: () => void }) {
  const t = tabDef(id);
  const Icon = t.icon;
  return (
    <TabLink
      tab={id}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`relative flex min-h-14 flex-col items-center justify-center gap-1 transition-transform active:scale-90 ${
        active ? "text-cyan" : "text-muted"
      }`}
    >
      {active && <ActiveBar />}
      <Icon className="text-[20px]" />
      <span className="font-mono text-[10.5px] font-medium">{t.shortLabel ?? t.label}</span>
    </TabLink>
  );
}
