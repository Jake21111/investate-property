"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Cinematic startup: the shop name rises out of swirling smoke, the gold
 * monogram settles, then the curtain lifts to reveal the site. Shown once per
 * browser session so returning visitors aren't delayed.
 */
export default function IntroSplash({ name, tagline }: { name: string; tagline: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = sessionStorage.getItem("md_intro_seen");
    if (seen) return;
    setShow(true);
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      sessionStorage.setItem("md_intro_seen", "1");
      setShow(false);
    }, reduce ? 600 : 3200);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <AnimatePresence onExitComplete={() => (document.body.style.overflow = "")}>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-bone"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
        >
          {/* drifting smoke layers */}
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute h-[60vh] w-[60vh] rounded-full blur-3xl"
              style={{
                background:
                  i === 1
                    ? "radial-gradient(circle, rgba(201,168,98,0.30), transparent 65%)"
                    : "radial-gradient(circle, rgba(150,142,130,0.35), transparent 65%)",
              }}
              initial={{ y: 220, x: (i - 1) * 120, opacity: 0, scale: 0.7 }}
              animate={{
                y: [-20, -120],
                opacity: [0, 0.9, 0],
                scale: [0.7, 1.4],
              }}
              transition={{ duration: 3.2, ease: "easeOut", delay: i * 0.25 }}
            />
          ))}

          <div className="relative flex flex-col items-center px-6 text-center">
            <motion.div
              className="mb-4 text-3xl text-gold"
              initial={{ opacity: 0, scale: 0.4, rotate: -12 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 140, damping: 12 }}
            >
              ✦
            </motion.div>

            <motion.h1
              className="font-display text-5xl font-800 tracking-[0.12em] text-graphite sm:text-7xl"
              initial={{ opacity: 0, y: 40, letterSpacing: "0.5em", filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, letterSpacing: "0.12em", filter: "blur(0px)" }}
              transition={{ delay: 0.35, duration: 1.1, ease: "easeOut" }}
            >
              {name}
            </motion.h1>

            <motion.div
              className="mt-4 h-px w-0 bg-gradient-to-r from-transparent via-gold to-transparent"
              animate={{ width: "16rem" }}
              transition={{ delay: 1.1, duration: 0.9, ease: "easeInOut" }}
            />

            <motion.p
              className="mt-4 font-sans text-xs uppercase tracking-[0.45em] text-gold-deep"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4, duration: 0.8 }}
            >
              {tagline}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
