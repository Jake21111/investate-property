"use client";

import { useFormState } from "react-dom";
import { useState } from "react";
import type { Service, Category } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { formatPrice, formatDuration } from "@/lib/time";
import { saveServiceAction, deleteServiceAction } from "@/app/admin/actions";
import SubmitButton from "./SubmitButton";
import Feedback from "./Feedback";

const empty = {
  id: 0,
  category: "barber" as Category,
  name: "",
  description: "",
  price: "",
  duration_min: 30,
  active: true,
  sort: 0,
};

export default function ServicesManager({ services }: { services: Service[] }) {
  const [saveState, saveAction] = useFormState(saveServiceAction, {} as never);
  const [, deleteAction] = useFormState(deleteServiceAction, {} as never);
  const [edit, setEdit] = useState<typeof empty>(empty);

  const startEdit = (s: Service) =>
    setEdit({
      id: s.id,
      category: s.category,
      name: s.name,
      description: s.description,
      price: (s.price_cents / 100).toString(),
      duration_min: s.duration_min,
      active: s.active === 1,
      sort: s.sort,
    });

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      {/* List */}
      <div>
        <h2 className="mb-4 font-display text-2xl text-graphite">Services &amp; pricelist</h2>
        <div className="space-y-6">
          {CATEGORIES.map((c) => {
            const list = services.filter((s) => s.category === c.key);
            return (
              <div key={c.key}>
                <h3 className="mb-2 font-sans text-xs font-semibold uppercase tracking-widest text-ash">
                  {c.label}
                </h3>
                <div className="overflow-hidden rounded-xl border border-graphite/10 bg-white/70">
                  {list.length === 0 && (
                    <p className="px-4 py-3 font-sans text-sm text-ash">No services yet.</p>
                  )}
                  {list.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-3 border-b border-graphite/5 px-4 py-3 last:border-0"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-body text-lg font-600 text-graphite">{s.name}</span>
                          {s.active !== 1 && (
                            <span className="rounded bg-ash/15 px-1.5 py-0.5 text-[10px] uppercase text-ash">Hidden</span>
                          )}
                        </div>
                        <div className="font-sans text-xs text-ash">
                          {formatPrice(s.price_cents)} · {formatDuration(s.duration_min)}
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button onClick={() => startEdit(s)} className="btn-ghost !px-3 !py-1.5 text-xs">Edit</button>
                        <form action={deleteAction}>
                          <input type="hidden" name="id" value={s.id} />
                          <SubmitButton className="btn-ghost !px-3 !py-1.5 text-xs !text-maroon" pendingLabel="…">
                            Delete
                          </SubmitButton>
                        </form>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <form action={saveAction} className="card" key={edit.id}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-xl text-graphite">{edit.id ? "Edit service" : "Add service"}</h3>
            {edit.id !== 0 && (
              <button type="button" onClick={() => setEdit(empty)} className="font-sans text-xs text-gold-deep underline">
                + New
              </button>
            )}
          </div>

          <input type="hidden" name="id" value={edit.id} />

          <label className="label">Category</label>
          <select name="category" defaultValue={edit.category} className="field mb-3">
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>

          <label className="label">Name</label>
          <input name="name" defaultValue={edit.name} className="field mb-3" required maxLength={80} />

          <label className="label">Description</label>
          <textarea name="description" defaultValue={edit.description} rows={2} className="field mb-3 resize-none" maxLength={400} />

          <div className="mb-3 grid grid-cols-2 gap-3">
            <div>
              <label className="label">Price (€)</label>
              <input name="price" defaultValue={edit.price} type="number" step="0.01" min="0" className="field" required />
            </div>
            <div>
              <label className="label">Duration (min)</label>
              <input name="duration_min" defaultValue={edit.duration_min} type="number" min="5" max="600" step="5" className="field" required />
            </div>
          </div>

          <div className="mb-4 grid grid-cols-2 items-end gap-3">
            <div>
              <label className="label">Sort order</label>
              <input name="sort" defaultValue={edit.sort} type="number" min="0" className="field" />
            </div>
            <label className="flex items-center gap-2 pb-3 font-sans text-sm text-graphite">
              <input name="active" type="checkbox" defaultChecked={edit.active} className="h-4 w-4 accent-[#6E2233]" />
              Visible on site
            </label>
          </div>

          <SubmitButton className="btn-primary w-full">{edit.id ? "Save changes" : "Add service"}</SubmitButton>
          <Feedback state={saveState} />
        </form>
      </div>
    </div>
  );
}
