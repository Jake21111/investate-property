"use client";

import { useFormState } from "react-dom";
import { useState } from "react";
import type { Booking } from "@/lib/types";
import { min12h, formatDuration } from "@/lib/time";
import { cancelBookingAction, deleteBookingAction } from "@/app/admin/actions";
import SubmitButton from "./SubmitButton";

function prettyDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function BookingsManager({ upcoming, recent }: { upcoming: Booking[]; recent: Booking[] }) {
  const [, cancelAction] = useFormState(cancelBookingAction, {} as never);
  const [, deleteAction] = useFormState(deleteBookingAction, {} as never);
  const [view, setView] = useState<"upcoming" | "all">("upcoming");

  const list = view === "upcoming" ? upcoming : recent;
  const grouped = groupByDate(list);

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-2xl text-graphite">Appointments</h2>
        <div className="flex gap-1 rounded-full border border-graphite/15 bg-white/70 p-1">
          {(["upcoming", "all"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`rounded-full px-4 py-1.5 font-sans text-xs font-semibold capitalize transition ${
                view === v ? "bg-maroon text-bone" : "text-graphite/70"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <p className="rounded-xl border border-graphite/10 bg-white/70 px-4 py-8 text-center font-sans text-sm text-ash">
          No {view === "upcoming" ? "upcoming" : ""} appointments.
        </p>
      ) : (
        <div className="space-y-6">
          {grouped.map(([date, items]) => (
            <div key={date}>
              <h3 className="mb-2 font-sans text-xs font-semibold uppercase tracking-widest text-gold-deep">
                {prettyDate(date)}
              </h3>
              <div className="overflow-hidden rounded-xl border border-graphite/10 bg-white/70">
                {items.map((b) => (
                  <div
                    key={b.id}
                    className={`flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-graphite/5 px-4 py-3 last:border-0 ${
                      b.status === "cancelled" ? "opacity-50" : ""
                    }`}
                  >
                    <div className="w-28 font-display text-lg text-graphite">
                      {min12h(b.start_min)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-body text-lg font-600 text-graphite">
                        {b.customer_name}{" "}
                        {b.status === "cancelled" && (
                          <span className="text-xs uppercase text-maroon">· cancelled</span>
                        )}
                      </div>
                      <div className="font-sans text-xs text-ash">
                        {b.service_name} · {formatDuration(b.duration_min)} · {b.phone} · {b.email}
                      </div>
                      {b.notes && <div className="mt-0.5 font-sans text-xs italic text-graphite/60">“{b.notes}”</div>}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-parchment px-2 py-1 font-sans text-[11px] tracking-wider text-graphite/70">
                        {b.reference}
                      </span>
                      {b.status !== "cancelled" && (
                        <form action={cancelAction}>
                          <input type="hidden" name="id" value={b.id} />
                          <SubmitButton className="btn-ghost !px-3 !py-1.5 text-xs" pendingLabel="…">
                            Cancel
                          </SubmitButton>
                        </form>
                      )}
                      <form action={deleteAction}>
                        <input type="hidden" name="id" value={b.id} />
                        <SubmitButton className="btn-ghost !px-3 !py-1.5 text-xs !text-maroon" pendingLabel="…">
                          ✕
                        </SubmitButton>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function groupByDate(list: Booking[]): [string, Booking[]][] {
  const map = new Map<string, Booking[]>();
  for (const b of list) {
    const arr = map.get(b.date) || [];
    arr.push(b);
    map.set(b.date, arr);
  }
  return Array.from(map.entries());
}
