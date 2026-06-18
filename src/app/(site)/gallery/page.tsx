import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import GalleryFilter from "@/components/GalleryFilter";
import { listGallery } from "@/server/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description: "A look at our barbering, tattoo and piercing work.",
};

export default function GalleryPage() {
  const items = listGallery();

  return (
    <section className="py-16 sm:py-20">
      <div className="container-x">
        <Reveal className="mx-auto mb-10 max-w-2xl text-center">
          <p className="eyebrow">Portfolio</p>
          <h1 className="mt-3 font-display text-4xl text-graphite sm:text-5xl">Our work</h1>
          <p className="mt-4 font-body text-xl text-graphite/70">
            Fresh from the chair and the studio.
          </p>
        </Reveal>

        {items.length === 0 ? (
          <div className="mx-auto max-w-md rounded-2xl border border-gold/20 bg-white/60 p-10 text-center">
            <p className="font-body text-xl text-graphite/70">
              Our gallery is being curated. Check back very soon.
            </p>
            <Link href="/book" className="btn-gold mt-6">Book an appointment</Link>
          </div>
        ) : (
          <GalleryFilter items={items} />
        )}
      </div>
    </section>
  );
}
