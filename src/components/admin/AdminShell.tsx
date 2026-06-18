"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Service, GalleryItem, Booking, ShopSettings } from "@/lib/types";
import ServicesManager from "./ServicesManager";
import GalleryManager from "./GalleryManager";
import BookingsManager from "./BookingsManager";
import SettingsManager from "./SettingsManager";

const tabs = ["Bookings", "Services", "Gallery", "Settings"] as const;
type Tab = (typeof tabs)[number];

export default function AdminShell({
  services,
  gallery,
  upcoming,
  recent,
  settings,
}: {
  services: Service[];
  gallery: GalleryItem[];
  upcoming: Booking[];
  recent: Booking[];
  settings: ShopSettings;
}) {
  const [tab, setTab] = useState<Tab>("Bookings");
  const router = useRouter();

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  return (
    <div>
      <header className="sticky top-0 z-40 border-b border-gold/20 bg-bone/90 backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg text-gold-deep">✦</span>
            <span className="font-display text-xl tracking-widest text-graphite">Mr. Dapper</span>
            <span className="ml-2 rounded-full bg-maroon/10 px-2.5 py-0.5 font-sans text-xs font-semibold text-maroon">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="btn-ghost !px-4 !py-2 text-xs">
              View site ↗
            </Link>
            <button onClick={logout} className="btn-ghost !px-4 !py-2 text-xs">
              Sign out
            </button>
          </div>
        </div>
        <nav className="container-x flex gap-1 overflow-x-auto pb-px">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`relative whitespace-nowrap px-4 py-3 font-sans text-sm font-medium transition ${
                tab === t ? "text-gold-deep" : "text-graphite/60 hover:text-graphite"
              }`}
            >
              {t}
              {tab === t && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded bg-gold" />}
            </button>
          ))}
        </nav>
      </header>

      <main className="container-x py-8">
        {tab === "Bookings" && <BookingsManager upcoming={upcoming} recent={recent} />}
        {tab === "Services" && <ServicesManager services={services} />}
        {tab === "Gallery" && <GalleryManager gallery={gallery} />}
        {tab === "Settings" && <SettingsManager settings={settings} />}
      </main>
    </div>
  );
}
