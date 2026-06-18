import type { Metadata } from "next";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = {
  title: "Booking Terms",
  description: "Booking and cancellation terms for Mr. Dapper Barber & Tattoo.",
};

export default function TermsPage() {
  const s = getSettings();
  return (
    <article className="container-x py-16 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="mt-3 font-display text-4xl text-graphite sm:text-5xl">Booking Terms</h1>

        <div className="mt-8 space-y-6 font-body text-lg leading-relaxed text-graphite/85">
          <Section title="Appointments">
            Each appointment reserves a specific window of time exclusively for you. To respect
            every guest, please arrive a few minutes early. Arriving more than 10 minutes late may
            require rescheduling so we don&apos;t run into the next booking.
          </Section>
          <Section title="Cancellations & changes">
            If you need to cancel or move your appointment, please let us know as early as possible
            by calling {s.phone} or emailing {s.email}, quoting your booking reference.
          </Section>
          <Section title="Tattoo & piercing">
            Tattoo and piercing services are available to clients aged 18 and over, and valid photo
            ID may be requested. Please disclose any allergies or medical conditions before your
            appointment. Aftercare guidance is provided and should be followed carefully.
          </Section>
          <Section title="Health & safety">
            We operate to strict hygiene standards using sterile, single-use equipment where
            applicable. We reserve the right to decline a service where it would be unsafe to proceed.
          </Section>
          <Section title="Pricing">
            Prices shown are guide prices and may vary for bespoke or complex work; any difference
            will always be agreed with you beforehand.
          </Section>
        </div>
      </div>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-2xl text-graphite">{title}</h2>
      <p className="mt-2">{children}</p>
    </section>
  );
}
