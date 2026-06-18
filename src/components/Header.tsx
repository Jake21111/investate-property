"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

const links = [
  { href: "/#services", label: "Services" },
  { href: "/#pricing", label: "Pricelist" },
  { href: "/gallery", label: "Gallery" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export default function Header({ name }: { name: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-gold/15 bg-bone/85 backdrop-blur-md shadow-sm"
          : "bg-transparent"
      }`}
    >
      <nav className="container-x flex h-16 items-center justify-between sm:h-20">
        <Link href="/" className="group flex items-center gap-2">
          <span className="text-lg text-gold-deep transition group-hover:rotate-180 duration-700">✦</span>
          <span className="font-display text-xl font-700 tracking-[0.18em] text-graphite sm:text-2xl">
            {name}
          </span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="group relative font-sans text-sm font-medium text-graphite/80 transition hover:text-gold-deep"
            >
              {l.label}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-gold transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
          <Link href="/book" className="btn-gold !px-6 !py-2.5">
            Book now
          </Link>
        </div>

        <button
          className="md:hidden flex h-10 w-10 items-center justify-center rounded-full border border-graphite/15 bg-white/60"
          aria-label="Open menu"
          aria-expanded={menu}
          onClick={() => setMenu((m) => !m)}
        >
          <div className="space-y-1.5">
            <span className={`block h-0.5 w-5 bg-graphite transition ${menu ? "translate-y-2 rotate-45" : ""}`} />
            <span className={`block h-0.5 w-5 bg-graphite transition ${menu ? "opacity-0" : ""}`} />
            <span className={`block h-0.5 w-5 bg-graphite transition ${menu ? "-translate-y-2 -rotate-45" : ""}`} />
          </div>
        </button>
      </nav>

      <AnimatePresence>
        {menu && (
          <motion.div
            className="md:hidden overflow-hidden border-t border-gold/15 bg-bone/95 backdrop-blur-md"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="container-x flex flex-col gap-1 py-4">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="rounded-lg px-3 py-3 font-sans text-base text-graphite/85 hover:bg-parchment"
                  onClick={() => setMenu(false)}
                >
                  {l.label}
                </Link>
              ))}
              <Link href="/book" className="btn-gold mt-2" onClick={() => setMenu(false)}>
                Book now
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
