"use client";

import type { ActionState } from "@/app/admin/actions";

export default function Feedback({ state }: { state: ActionState }) {
  if (!state) return null;
  if (state.error)
    return (
      <p className="mt-2 rounded-lg border border-maroon/25 bg-maroon/5 px-3 py-2 font-sans text-sm text-maroon">
        {state.error}
      </p>
    );
  if (state.message)
    return (
      <p className="mt-2 rounded-lg border border-emerald-600/25 bg-emerald-50 px-3 py-2 font-sans text-sm text-emerald-700">
        {state.message}
      </p>
    );
  return null;
}
