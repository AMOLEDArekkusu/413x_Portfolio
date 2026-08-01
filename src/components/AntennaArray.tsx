"use client";

import { useEffect, useRef } from "react";

const COLS = 10;
const ROWS = 10;
const PAD = 60;

export function AntennaArray() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let size = 640;
    let t = 0;
    let frame = 0;

    function resize() {
      size = canvas!.clientWidth || 640;
      canvas!.width = size * dpr;
      canvas!.height = size * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx!.clearRect(0, 0, size, size);
      const gap = (size - PAD * 2) / (COLS - 1);

      for (let i = 0; i < COLS; i++) {
        for (let j = 0; j < ROWS; j++) {
          const x = PAD + i * gap;
          const y = PAD + j * gap;
          const dist = Math.sqrt(i * i + j * j);
          const wave = Math.sin(dist * 0.55 - t) * 0.5 + 0.5;
          const r = 2 + wave * 2.4;
          const alpha = 0.12 + wave * 0.55;
          ctx!.beginPath();
          ctx!.arc(x, y, r, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(57, 255, 136, ${alpha})`;
          ctx!.fill();
        }
      }

      if (!reduceMotion) {
        t += 0.02;
        frame = requestAnimationFrame(draw);
      }
    }

    resize();
    draw();
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -right-[5%] top-0 h-[320px] w-[320px] opacity-40 sm:-right-[8%] sm:h-[640px] sm:w-[640px] sm:opacity-90"
    />
  );
}
