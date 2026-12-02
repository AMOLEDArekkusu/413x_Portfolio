"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BsTerminalFill } from "react-icons/bs";

/* Easter egg: clicking the Dock's Trash opens a tiny terminal that "empties" it. */

const COMMAND = "rm -rf ./trash";
const OUTPUT = [
  "→ 0 files found",
  "Trash is empty — nothing to delete.",
  "Still empty. Every project here is a keeper.",
  "Nothing to delete. Ever. Promise.",
];

const TYPE_MS = 55; // per character
const RUN_MS = 900; // "processing" spinner
const LINE_MS = 420; // between output lines
const SPINNER = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

function useScript(run: number, instant: boolean) {
  const [typed, setTyped] = useState(0);
  const [running, setRunning] = useState(false);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (run === 0) return;
    const ids: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void) => ids.push(setTimeout(fn, ms));

    if (instant) {
      at(0, () => {
        setTyped(COMMAND.length);
        setRunning(false);
        setShown(OUTPUT.length);
      });
    } else {
      at(0, () => {
        setTyped(0);
        setRunning(false);
        setShown(0);
      });
      let t = 300;
      for (let i = 1; i <= COMMAND.length; i++) at((t += TYPE_MS), () => setTyped(i));
      at((t += 250), () => setRunning(true));
      at((t += RUN_MS), () => setRunning(false));
      for (let i = 1; i <= OUTPUT.length; i++) at((t += i === 1 ? 0 : LINE_MS), () => setShown(i));
    }
    return () => ids.forEach(clearTimeout);
  }, [run, instant]);

  return { typed, running, shown, done: shown === OUTPUT.length };
}

function Spinner() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % SPINNER.length), 80);
    return () => clearInterval(id);
  }, []);
  return <span className="text-amber-glow">{SPINNER[i]}</span>;
}

/**
 * @param run  bumps on every Trash click; 0 = closed. A new value replays the script.
 */
export function TrashTerminal({ run, onClose }: { run: number; onClose: () => void }) {
  const open = run > 0;
  const reduce = useReducedMotion() ?? false;
  const { typed, running, shown, done } = useScript(run, reduce);
  const panelRef = useRef<HTMLDivElement>(null);

  // Effect event: always calls the latest onClose without re-running the effect
  // (which would re-steal focus) every time the parent re-renders.
  const close = useEffectEvent(() => onClose());

  // Esc / click outside closes; focus moves into the window so Esc works at once.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onDown = (e: MouseEvent) => {
      const t = e.target as Element;
      if (panelRef.current?.contains(t) || t.closest?.('[aria-label^="Trash"]')) return;
      close();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          role="dialog"
          tabIndex={-1}
          aria-label="Trash — terminal"
          initial={{ opacity: 0, scale: 0.6, y: 60 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 60 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          style={{
            transformOrigin: "bottom right",
            boxShadow: "0 0 0 1px var(--ink-line), 0 30px 60px -15px rgba(0,0,0,0.6), 0 0 40px -12px rgba(57,255,136,0.25)",
          }}
          className="pointer-events-auto fixed bottom-[6.25rem] left-1/2 z-[44] w-[440px] max-w-[92vw] -translate-x-1/2 overflow-hidden outline-none rounded-lg border border-ink-line bg-ink"
        >
          {/* title bar */}
          <div className="relative flex h-9 items-center border-b border-ink-line bg-ink-2 px-3.5">
            <div className="flex items-center gap-1.5">
              <button
                onClick={onClose}
                aria-label="Close terminal"
                className="h-3 w-3 rounded-full border border-[#e0443e]/60 bg-[#ff5f57] outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-cyan-glow focus-visible:ring-offset-1 focus-visible:ring-offset-ink"
              />
              <span className="h-3 w-3 rounded-full border border-[#dea123]/60 bg-[#ffbd2e]" />
              <span className="h-3 w-3 rounded-full border border-[#1aab29]/60 bg-[#28c840]" />
            </div>
            <span className="absolute left-1/2 flex -translate-x-1/2 items-center gap-1.5 font-mono text-[11px] text-white/60">
              <BsTerminalFill className="text-cyan-glow" />
              trash — zsh
            </span>
          </div>

          {/* session */}
          <div className="min-h-[188px] px-4 py-3.5 font-mono text-[12.5px] leading-relaxed text-white/85">
            <p>
              <span className="text-cyan-glow">413x@trash</span>
              <span className="text-white/40"> ~ </span>
              <span className="text-amber-glow">$</span>{" "}
              <span aria-hidden>{COMMAND.slice(0, typed)}</span>
              <span className="sr-only">{COMMAND}</span>
              {typed < COMMAND.length && <Cursor />}
            </p>

            {running && (
              <p className="text-white/55">
                <Spinner /> deleting…
              </p>
            )}

            <div role="log">
              {OUTPUT.slice(0, shown).map((line, i) => (
                <motion.p
                  key={line}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.18 }}
                  className={i === 0 ? "text-amber-glow" : "text-cyan-glow"}
                >
                  {line}
                </motion.p>
              ))}
            </div>

            {done && (
              <p className="mt-1">
                <span className="text-cyan-glow">413x@trash</span>
                <span className="text-white/40"> ~ </span>
                <span className="text-amber-glow">$</span> <Cursor />
              </p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Cursor() {
  return <span aria-hidden className="ml-px inline-block h-3.5 w-[7px] translate-y-0.5 animate-pulse bg-cyan-glow" />;
}
