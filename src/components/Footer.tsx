import Link from "next/link";
import type { ShopSettings } from "@/lib/types";
import CookieSettingsButton from "./CookieSettingsButton";

export default function Footer({ s }: { s: ShopSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer id="contact" className="relative mt-24 border-t border-gold/20 bg-parchment/60">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="text-lg text-gold-deep">✦</span>
            <span className="font-display text-2xl tracking-[0.16em] text-graphite">{s.name}</span>
          </div>
          <p className="mt-3 max-w-sm font-body text-lg leading-relaxed text-graphite/75">
            {s.tagline}. A modern studio with an old-world soul — barbering, tattoo &amp;
            piercing crafted with patience and precision.
          </p>
          <div className="mt-4 flex gap-3">
            {s.instagram && (
              <a href={s.instagram} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-4 !py-2 text-xs">
                Instagram
              </a>
            )}
            {s.facebook && (
              <a href={s.facebook} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-4 !py-2 text-xs">
                Facebook
              </a>
            )}
          </div>
        </div>

        <div>
          <h3 className="eyebrow mb-3">Visit</h3>
          <address className="space-y-2 font-sans text-sm not-italic text-graphite/80">
            <p>{s.address}</p>
            <p>
              <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="hover:text-gold-deep">
                {s.phone}
              </a>
            </p>
            <p>
              <a href={`mailto:${s.email}`} className="hover:text-gold-deep">
                {s.email}
              </a>
            </p>
          </address>
        </div>

        <div>
          <h3 className="eyebrow mb-3">Studio</h3>
          <ul className="space-y-2 font-sans text-sm text-graphite/80">
            <li><Link href="/book" className="hover:text-gold-deep">Book an appointment</Link></li>
            <li><Link href="/gallery" className="hover:text-gold-deep">Gallery</Link></li>
            <li><Link href="/privacy" className="hover:text-gold-deep">Privacy &amp; Cookies</Link></li>
            <li><Link href="/terms" className="hover:text-gold-deep">Terms</Link></li>
            <li><CookieSettingsButton /></li>
          </ul>
        </div>
      </div>

      <div className="gold-rule" />
      <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-center sm:flex-row sm:text-left">
        <p className="font-sans text-xs text-ash">
          © {year} {s.name}. All rights reserved. Valletta · Malta.
        </p>
        <p className="font-sans text-xs text-ash">
          Crafted with care · VAT &amp; GDPR compliant
        </p>
      </div>
    </footer>
  );
}
