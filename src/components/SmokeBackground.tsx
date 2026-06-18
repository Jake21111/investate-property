"use client";

import { useEffect, useRef } from "react";

interface Puff {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  hue: number; // 0 = grey, 1 = gold tint
}

/**
 * Soft, dusty smoke that drifts upward behind the page content. Tuned for a
 * light palette (low-opacity warm greys + faint gold), GPU-friendly, and it
 * pauses when the tab is hidden or the user prefers reduced motion.
 */
export default function SmokeBackground({ density = 1 }: { density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const puffs: Puff[] = [];
    const target = Math.round((reduce ? 6 : 22) * density);

    const spawn = (initial = false): Puff => {
      const maxLife = 9000 + Math.random() * 9000;
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : height + 60,
        r: 60 + Math.random() * 140,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -(0.18 + Math.random() * 0.35),
        life: initial ? Math.random() * maxLife : 0,
        maxLife,
        hue: Math.random() < 0.25 ? 1 : 0,
      };
    };

    for (let i = 0; i < target; i++) puffs.push(spawn(true));

    let last = performance.now();
    let raf = 0;
    let running = true;

    const frame = (now: number) => {
      if (!running) return;
      const dt = Math.min(now - last, 50);
      last = now;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += dt * 0.012;

        const t = p.life / p.maxLife;
        if (t >= 1 || p.y < -p.r) {
          puffs[i] = spawn(false);
          continue;
        }
        // Fade in then out across the lifetime.
        const fade = Math.sin(Math.min(t, 1) * Math.PI);
        const alpha = fade * (reduce ? 0.05 : 0.09);

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        if (p.hue === 1) {
          grad.addColorStop(0, `rgba(201,168,98,${alpha})`);
          grad.addColorStop(1, "rgba(201,168,98,0)");
        } else {
          grad.addColorStop(0, `rgba(150,142,130,${alpha})`);
          grad.addColorStop(1, "rgba(150,142,130,0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}
