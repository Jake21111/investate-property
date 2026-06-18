import Link from "next/link";
import Image from "next/image";
import Hero from "@/components/Hero";
import Reveal from "@/components/Reveal";
import { getSettings } from "@/server/settings";
import { listServices, listGallery } from "@/server/content";
import { CATEGORIES } from "@/lib/types";
import { formatPrice, formatDuration } from "@/lib/time";

export const dynamic = "force-dynamic";

const CATEGORY_ICON: Record<string, string> = {
  barber: "✂",
  tattoo: "🖋",
  piercing: "💎",
};

export default function HomePage() {
  const s = getSettings();
  const services = listServices({ activeOnly: true });
  const gallery = listGallery().slice(0, 6);

  return (
    <>
      <Hero name={s.name} tagline={s.tagline} />

      {/* Marquee strip */}
      <div className="border-y border-gold/15 bg-white/40 py-4 backdrop-blur-sm">
        <div className="container-x flex flex-wrap items-center justify-center gap-x-8 gap-y-2 font-display text-sm uppercase tracking-[0.3em] text-graphite/50">
          <span>Skin Fades</span><span className="text-gold">✦</span>
          <span>Hot-Towel Shaves</span><span className="text-gold">✦</span>
          <span>Fine-Line Tattoo</span><span className="text-gold">✦</span>
          <span>Sterile Piercing</span><span className="text-gold">✦</span>
          <span>Beard Sculpting</span>
        </div>
      </div>

      {/* Services */}
      <section id="services" className="relative py-24">
        <div className="container-x">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">The craft</p>
            <h2 className="mt-3 font-display text-4xl text-graphite sm:text-5xl">
              Three disciplines, one standard
            </h2>
            <div className="mx-auto mt-5 gold-rule max-w-xs" />
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {CATEGORIES.map((c, i) => {
              const count = services.filter((sv) => sv.category === c.key).length;
              return (
                <Reveal key={c.key} i={i}>
                  <div className="card group h-full transition-all duration-500 hover:-translate-y-1.5 hover:shadow-gold">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-b from-gold-soft/30 to-gold/20 text-2xl text-gold-deep shadow-inner">
                      {CATEGORY_ICON[c.key]}
                    </div>
                    <h3 className="font-display text-2xl text-graphite">{c.label}</h3>
                    <p className="mt-2 font-body text-lg leading-relaxed text-graphite/70">{c.blurb}</p>
                    <p className="mt-4 font-sans text-xs uppercase tracking-widest text-ash">
                      {count} {count === 1 ? "service" : "services"} available
                    </p>
                    <Link
                      href="/book"
                      className="mt-5 inline-flex items-center gap-1 font-sans text-sm font-semibold text-gold-deep transition group-hover:gap-2"
                    >
                      Book this <span aria-hidden>→</span>
                    </Link>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricelist */}
      <section id="pricing" className="relative py-24">
        <div className="absolute inset-0 -z-10 bg-paper-grain" aria-hidden />
        <div className="container-x">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Transparent pricing</p>
            <h2 className="mt-3 font-display text-4xl text-graphite sm:text-5xl">The Pricelist</h2>
            <p className="mt-4 font-body text-lg text-graphite/70">
              Every appointment is timed to the minute, so your slot is truly yours.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-8 lg:grid-cols-3">
            {CATEGORIES.map((c, ci) => {
              const list = services.filter((sv) => sv.category === c.key);
              return (
                <Reveal key={c.key} i={ci}>
                  <div className="card h-full">
                    <div className="mb-5 flex items-center justify-between border-b border-gold/20 pb-4">
                      <h3 className="font-display text-2xl text-graphite">{c.label}</h3>
                      <span className="text-xl text-gold-deep">{CATEGORY_ICON[c.key]}</span>
                    </div>
                    {list.length === 0 ? (
                      <p className="font-body text-graphite/50">Coming soon.</p>
                    ) : (
                      <ul className="space-y-4">
                        {list.map((sv) => (
                          <li key={sv.id} className="group">
                            <div className="flex items-baseline justify-between gap-3">
                              <span className="font-body text-lg font-600 text-graphite">{sv.name}</span>
                              <span className="flex-1 translate-y-[-3px] border-b border-dotted border-ash/40" />
                              <span className="font-display text-lg text-gold-deep">{formatPrice(sv.price_cents)}</span>
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 font-sans text-xs text-ash">
                              <span>{formatDuration(sv.duration_min)}</span>
                              {sv.description && <span className="text-ash/60">· {sv.description}</span>}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal className="mt-12 text-center">
            <Link href="/book" className="btn-primary !px-8 !py-3.5 text-base">
              Reserve your slot
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Gallery preview */}
      {gallery.length > 0 && (
        <section className="py-24">
          <div className="container-x">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Our work</p>
                <h2 className="mt-3 font-display text-4xl text-graphite sm:text-5xl">From the studio</h2>
              </div>
              <Link href="/gallery" className="btn-ghost">View full gallery →</Link>
            </Reveal>

            <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {gallery.map((g, i) => (
                <Reveal key={g.id} i={i % 3}>
                  <div className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-gold/15 shadow-premium">
                    <Image
                      src={g.image_path}
                      alt={g.title || `${g.category} work`}
                      fill
                      sizes="(max-width:768px) 50vw, 33vw"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-graphite/60 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                    <span className="absolute bottom-3 left-3 font-sans text-xs uppercase tracking-widest text-bone opacity-0 transition group-hover:opacity-100">
                      {g.title || g.category}
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About */}
      <section id="about" className="py-24">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">Our story</p>
            <h2 className="mt-3 font-display text-4xl text-graphite sm:text-5xl">
              An old soul, a sharp edge
            </h2>
            <p className="mt-6 font-body text-xl leading-relaxed text-graphite/80">{s.about}</p>
            <div className="mt-8 grid grid-cols-3 gap-4">
              {[
                ["10+", "Years honing"],
                ["100%", "Sterile tools"],
                ["5★", "Guest rated"],
              ].map(([n, l]) => (
                <div key={l} className="rounded-xl border border-gold/15 bg-white/60 p-4 text-center">
                  <div className="font-display text-2xl text-gold-deep">{n}</div>
                  <div className="mt-1 font-sans text-xs uppercase tracking-wide text-ash">{l}</div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal i={1}>
            <div className="relative">
              <div className="absolute -inset-4 -z-10 rounded-3xl bg-gold/10 blur-2xl" />
              <div className="rounded-3xl border border-gold/20 bg-gradient-to-br from-parchment to-sand/70 p-10 shadow-premium">
                <blockquote className="font-body text-2xl italic leading-relaxed text-graphite/85">
                  &ldquo;We don&apos;t rush art. Whether it&apos;s a fade, a fine line or a
                  fresh piercing — you leave looking exactly as you imagined, and a little
                  better.&rdquo;
                </blockquote>
                <p className="mt-6 font-display text-lg tracking-widest text-gold-deep">
                  — Mr. Dapper
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Contact / visit */}
      <section className="py-24">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">Find us</p>
            <h2 className="mt-3 font-display text-4xl text-graphite sm:text-5xl">Visit the studio</h2>
            <div className="mt-6 space-y-4 font-body text-lg text-graphite/80">
              <p>📍 {s.address}</p>
              <p>📞 <a className="hover:text-gold-deep" href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a></p>
              <p>✉️ <a className="hover:text-gold-deep" href={`mailto:${s.email}`}>{s.email}</a></p>
            </div>
            <div className="mt-7">
              <h3 className="eyebrow mb-2">Opening hours</h3>
              <OpeningHours s={s} />
            </div>
            <Link href="/book" className="btn-gold mt-8 !px-8 !py-3.5 text-base">Book now</Link>
          </Reveal>

          <Reveal i={1}>
            <div className="h-full min-h-[20rem] overflow-hidden rounded-3xl border border-gold/20 shadow-premium">
              <iframe
                title="Map"
                src={s.mapEmbed}
                className="h-full min-h-[20rem] w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function OpeningHours({ s }: { s: ReturnType<typeof getSettings> }) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return (
    <ul className="divide-y divide-gold/10 rounded-xl border border-gold/15 bg-white/60">
      {s.hours.map((h, i) => (
        <li key={i} className="flex items-center justify-between px-4 py-2.5 font-sans text-sm">
          <span className="text-graphite/80">{days[i]}</span>
          <span className={h.closed ? "text-ash" : "font-medium text-graphite"}>
            {h.closed ? "Closed" : `${h.open} – ${h.close}`}
          </span>
        </li>
      ))}
    </ul>
  );
}
