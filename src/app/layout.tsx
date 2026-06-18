import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/server/settings";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-cinzel",
  display: "swap",
});
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export function generateMetadata(): Metadata {
  const s = getSettings();
  const title = `${s.name} — ${s.tagline}`;
  return {
    title: {
      default: title,
      template: `%s · ${s.name}`,
    },
    description:
      `${s.name} — premium barbering, fine-art tattoo and sterile piercing in Malta. ` +
      `Book your appointment online with live availability.`,
    keywords: [
      "barber Malta",
      "tattoo Malta",
      "piercing Malta",
      "Valletta barber",
      s.name,
      "online booking",
    ],
    openGraph: {
      title,
      description: "Premium barber, tattoo & piercing studio in Malta. Book online.",
      type: "website",
      locale: "en_MT",
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#6E2233",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cinzel.variable} ${cormorant.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
