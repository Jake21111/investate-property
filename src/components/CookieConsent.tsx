"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";

const STORAGE_KEY = "md_cookie_consent_v1";

type Consent = { necessary: true; analytics: boolean; ts: number };

/**
 * Malta / EU (GDPR + ePrivacy) compliant cookie banner. No non-essential
 * cookies or trackers are set until the visitor makes an explicit choice, and
 * consent can always be re-opened from the footer.
 */
export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener("md:open-cookie-settings", reopen);
    return () => window.removeEventListener("md:open-cookie-settings", reopen);
  }, []);

  const persist = (consent: Consent) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
    setOpen(false);
    setDetails(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label="Cookie consent"
          aria-live="polite"
          className="fixed inset-x-0 bottom-0 z-[90] p-3 sm:p-5"
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 26 }}
        >
          <div className="container-x">
            <div className="card mx-auto max-w-3xl border-gold/30">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 text-xl text-gold-deep">🍪</span>
                <div className="flex-1">
                  <h2 className="font-display text-lg text-graphite">We value your privacy</h2>
                  <p className="mt-1 font-sans text-sm leading-relaxed text-graphite/80">
                    We use strictly necessary cookies to make this site work (such as
                    remembering your booking session). With your permission we&apos;d also
                    use anonymous analytics to improve the experience. You can change your
                    mind anytime. See our{" "}
                    <Link href="/privacy" className="font-semibold text-gold-deep underline underline-offset-2">
                      Privacy &amp; Cookie Policy
                    </Link>
                    .
                  </p>

                  {details && (
                    <div className="mt-3 space-y-2 rounded-xl bg-parchment/70 p-3 font-sans text-xs text-graphite/80">
                      <p><strong>Strictly necessary</strong> — always on. Security &amp; booking session.</p>
                      <p><strong>Analytics</strong> — optional. Anonymous usage statistics. Off until you allow it.</p>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      className="btn-gold"
                      onClick={() => persist({ necessary: true, analytics: true, ts: Date.now() })}
                    >
                      Accept all
                    </button>
                    <button
                      className="btn-ghost"
                      onClick={() => persist({ necessary: true, analytics: false, ts: Date.now() })}
                    >
                      Necessary only
                    </button>
                    <button
                      className="btn-ghost"
                      onClick={() => setDetails((d) => !d)}
                      aria-expanded={details}
                    >
                      {details ? "Hide details" : "Manage choices"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
