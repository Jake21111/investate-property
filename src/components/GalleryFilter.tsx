"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import type { GalleryItem } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";

export default function GalleryFilter({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState<"all" | string>("all");
  const [active, setActive] = useState<GalleryItem | null>(null);

  const available = CATEGORIES.filter((c) => items.some((i) => i.category === c.key));
  const shown = filter === "all" ? items : items.filter((i) => i.category === filter);

  return (
    <>
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
          All
        </FilterChip>
        {available.map((c) => (
          <FilterChip key={c.key} active={filter === c.key} onClick={() => setFilter(c.key)}>
            {c.label}
          </FilterChip>
        ))}
      </div>

      <motion.div layout className="columns-2 gap-3 sm:columns-3 sm:gap-4 [&>*]:mb-3 sm:[&>*]:mb-4">
        {shown.map((g) => (
          <motion.button
            layout
            key={g.id}
            onClick={() => setActive(g)}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="group relative block w-full overflow-hidden rounded-2xl border border-gold/15 shadow-premium"
          >
            <Image
              src={g.image_path}
              alt={g.title || `${g.category} work`}
              width={500}
              height={650}
              className="h-auto w-full object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-graphite/65 to-transparent opacity-0 transition group-hover:opacity-100">
              <span className="p-4 font-sans text-xs uppercase tracking-widest text-bone">
                {g.title || g.category}
              </span>
            </div>
          </motion.button>
        ))}
      </motion.div>

      <AnimatePresence>
        {active && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-graphite/80 p-4 backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
          >
            <motion.div
              className="relative max-h-[88vh] max-w-3xl overflow-hidden rounded-2xl border border-gold/30 bg-bone"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={active.image_path}
                alt={active.title || active.category}
                width={1000}
                height={1300}
                className="max-h-[80vh] w-auto object-contain"
              />
              {active.title && (
                <p className="p-4 text-center font-body text-lg text-graphite">{active.title}</p>
              )}
              <button
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-bone/90 text-graphite shadow"
                onClick={() => setActive(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-5 py-2 font-sans text-sm font-medium transition ${
        active
          ? "border-gold bg-gold/20 text-gold-deep"
          : "border-graphite/15 bg-white/70 text-graphite/75 hover:border-gold/50"
      }`}
    >
      {children}
    </button>
  );
}
