"use client";

import { useFormState } from "react-dom";
import Image from "next/image";
import type { GalleryItem } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { uploadGalleryAction, deleteGalleryAction } from "@/app/admin/actions";
import SubmitButton from "./SubmitButton";
import Feedback from "./Feedback";

export default function GalleryManager({ gallery }: { gallery: GalleryItem[] }) {
  const [uploadState, uploadAction] = useFormState(uploadGalleryAction, {} as never);
  const [, deleteAction] = useFormState(deleteGalleryAction, {} as never);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div>
        <h2 className="mb-4 font-display text-2xl text-graphite">Gallery ({gallery.length})</h2>
        {gallery.length === 0 ? (
          <p className="rounded-xl border border-graphite/10 bg-white/70 px-4 py-6 text-center font-sans text-sm text-ash">
            No images yet. Upload your work using the panel.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {gallery.map((g) => (
              <div key={g.id} className="group relative overflow-hidden rounded-xl border border-graphite/10">
                <Image
                  src={g.image_path}
                  alt={g.title || g.category}
                  width={300}
                  height={380}
                  className="h-44 w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-graphite/70 px-2 py-1.5">
                  <span className="truncate font-sans text-[11px] uppercase tracking-wide text-bone">{g.category}</span>
                  <form action={deleteAction}>
                    <input type="hidden" name="id" value={g.id} />
                    <SubmitButton className="font-sans text-[11px] font-semibold text-bone/90 hover:text-white" pendingLabel="…">
                      Delete
                    </SubmitButton>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="lg:sticky lg:top-28 lg:self-start">
        <form action={uploadAction} className="card">
          <h3 className="mb-4 font-display text-xl text-graphite">Upload work</h3>

          <label className="label">Category</label>
          <select name="category" className="field mb-3" defaultValue="barber">
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>

          <label className="label">Title (optional)</label>
          <input name="title" className="field mb-3" maxLength={120} placeholder="e.g. Skin fade & beard" />

          <label className="label">Image (JPG, PNG, WebP · max 6 MB)</label>
          <input name="image" type="file" accept="image/jpeg,image/png,image/webp" required
            className="field mb-4 file:mr-3 file:rounded-md file:border-0 file:bg-maroon file:px-3 file:py-1.5 file:text-bone" />

          <SubmitButton className="btn-primary w-full" pendingLabel="Uploading…">Add to gallery</SubmitButton>
          <Feedback state={uploadState} />
        </form>
      </div>
    </div>
  );
}
