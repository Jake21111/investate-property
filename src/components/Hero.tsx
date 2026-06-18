"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function Hero({ name, tagline }: { name: string; tagline: string }) {
  return (
    <section className="relative flex min-h-[88vh] items-center justify-center overflow-hidden">
      {/* layered glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/3 h-[40rem] w-[40rem] -translate-x-1/2 rounded-full bg-gold/10 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-maroon/10 blur-[100px]" />
      </div>

      <div className="container-x relative text-center">
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.7 }}
        >
          Valletta · Malta · Est. with intent
        </motion.p>

        <motion.h1
          className="mx-auto mt-5 max-w-4xl font-display text-5xl font-800 leading-[1.05] tracking-wide text-graphite sm:text-7xl"
          initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.2, duration: 0.9 }}
        >
          {name}
          <span className="mt-2 block text-3xl font-600 sm:text-4xl">
            <span className="gold-text">{tagline}</span>
          </span>
        </motion.h1>

        <motion.p
          className="mx-auto mt-6 max-w-xl font-body text-xl leading-relaxed text-graphite/75"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.8 }}
        >
          Master barbering, fine-art tattoo and meticulous piercing — delivered with
          old-world patience and a premium, unhurried touch.
        </motion.p>

        <motion.div
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
        >
          <Link href="/book" className="btn-gold !px-8 !py-3.5 text-base">
            Book your appointment
          </Link>
          <Link href="/#services" className="btn-ghost !px-8 !py-3.5 text-base">
            Explore the craft
          </Link>
        </motion.div>

        <motion.div
          className="mt-14 flex items-center justify-center gap-8 font-sans text-sm text-graphite/70"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.85, duration: 1 }}
        >
          {[
            ["Sterile", "& certified"],
            ["Live", "availability"],
            ["By", "appointment"],
          ].map(([a, b]) => (
            <div key={a} className="text-center">
              <div className="font-display text-lg text-gold-deep">{a}</div>
              <div className="text-xs uppercase tracking-widest text-ash">{b}</div>
            </div>
          ))}
        </motion.div>
      </div>

      <motion.div
        className="absolute bottom-7 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 9, 0] }}
        transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
        aria-hidden
      >
        <div className="h-9 w-5 rounded-full border border-gold/40 p-1">
          <div className="mx-auto h-2 w-1 rounded-full bg-gold/70" />
        </div>
      </motion.div>
    </section>
  );
}
