import type { Metadata } from "next";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = {
  title: "Privacy & Cookie Policy",
  description: "How Mr. Dapper handles your personal data and cookies under GDPR and Maltese law.",
};

export default function PrivacyPage() {
  const s = getSettings();
  return (
    <article className="container-x prose-dapper py-16 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="mt-3 font-display text-4xl text-graphite sm:text-5xl">Privacy &amp; Cookie Policy</h1>
        <p className="mt-2 font-sans text-sm text-ash">Last updated: {new Date().getFullYear()}</p>

        <div className="mt-8 space-y-6 font-body text-lg leading-relaxed text-graphite/85">
          <Section title="1. Who we are">
            {s.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) operates this website and studio at {s.address}.
            We are the data controller for the personal data described here. For any privacy
            request, contact us at <a className="text-gold-deep underline" href={`mailto:${s.email}`}>{s.email}</a>.
            This policy is provided in line with the EU General Data Protection Regulation (GDPR),
            the ePrivacy Directive, and Malta&apos;s Data Protection Act (Chapter 586 of the Laws of Malta).
          </Section>

          <Section title="2. What we collect">
            When you book an appointment we collect your name, email address, phone number, the
            service requested, your chosen date and time, and any optional notes you provide.
            We do not collect payment-card details on this website.
          </Section>

          <Section title="3. Why we use it (lawful basis)">
            We process your booking data to perform the appointment you request (contract), to
            contact you about that appointment, and to keep accurate business records (legitimate
            interest and legal obligation). We only send marketing if you have separately opted in
            (consent), and you can withdraw at any time.
          </Section>

          <Section title="4. Cookies">
            We use <strong>strictly necessary</strong> cookies that are required for the website and
            booking session to function and to keep the site secure. These do not require consent.
            Any <strong>optional analytics</strong> cookies are only set after you explicitly accept
            them in our cookie banner, and you can change your choice at any time via
            &ldquo;Cookie settings&rdquo; in the footer. No advertising or third-party tracking
            cookies are used.
          </Section>

          <Section title="5. How long we keep it">
            Booking records are retained only as long as necessary to provide our services and to
            meet legal and accounting obligations, after which they are securely deleted or anonymised.
          </Section>

          <Section title="6. Sharing">
            We do not sell your data. It is accessible only to authorised studio staff and to the
            hosting/IT providers that operate this website on our behalf under appropriate safeguards.
          </Section>

          <Section title="7. Your rights">
            Under the GDPR you have the right to access, rectify, erase, restrict or object to the
            processing of your data, and to data portability. You may also lodge a complaint with the
            Maltese Information and Data Protection Commissioner (IDPC), <span className="whitespace-nowrap">idpc.org.mt</span>.
            To exercise any right, email <a className="text-gold-deep underline" href={`mailto:${s.email}`}>{s.email}</a>.
          </Section>

          <Section title="8. Security">
            We apply appropriate technical and organisational measures — including encryption in
            transit, hashed administrator credentials, validated inputs and access controls — to
            protect your data against unauthorised access or loss.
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
