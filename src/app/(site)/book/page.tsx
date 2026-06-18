import type { Metadata } from "next";
import BookingWizard from "@/components/BookingWizard";
import Reveal from "@/components/Reveal";
import { listServices } from "@/server/content";
import { getSettings } from "@/server/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book an appointment",
  description: "Reserve your barber, tattoo or piercing appointment with live availability.",
};

export default function BookPage() {
  const services = listServices({ activeOnly: true });
  const s = getSettings();

  return (
    <section className="py-16 sm:py-20">
      <div className="container-x">
        <Reveal className="mx-auto mb-12 max-w-2xl text-center">
          <p className="eyebrow">Reservations</p>
          <h1 className="mt-3 font-display text-4xl text-graphite sm:text-5xl">Book your visit</h1>
          <p className="mt-4 font-body text-xl leading-relaxed text-graphite/70">
            Choose your service, see exactly when we&apos;re free, and lock in a time in
            under a minute. No overlaps, no waiting — your slot is yours alone.
          </p>
        </Reveal>

        <BookingWizard services={services} maxAdvanceDays={s.maxAdvanceDays} />
      </div>
    </section>
  );
}
