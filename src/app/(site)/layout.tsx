import SmokeBackground from "@/components/SmokeBackground";
import IntroSplash from "@/components/IntroSplash";
import CookieConsent from "@/components/CookieConsent";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getSettings } from "@/server/settings";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = getSettings();
  return (
    <>
      <SmokeBackground />
      <div className="dust-overlay pointer-events-none fixed inset-0 -z-10" aria-hidden />
      <IntroSplash name={s.name} tagline={s.tagline} />
      <Header name={s.name} />
      <main className="relative pt-16 sm:pt-20">{children}</main>
      <Footer s={s} />
      <CookieConsent />
    </>
  );
}
