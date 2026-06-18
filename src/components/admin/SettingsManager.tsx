"use client";

import { useFormState } from "react-dom";
import type { ShopSettings } from "@/lib/types";
import { WEEKDAYS } from "@/lib/types";
import { saveSettingsAction, changePasswordAction } from "@/app/admin/actions";
import SubmitButton from "./SubmitButton";
import Feedback from "./Feedback";

export default function SettingsManager({ settings }: { settings: ShopSettings }) {
  const [state, action] = useFormState(saveSettingsAction, {} as never);
  const [pwState, pwAction] = useFormState(changePasswordAction, {} as never);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <form action={action} className="card space-y-5">
        <h2 className="font-display text-2xl text-graphite">Shop settings</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Shop name" name="name" defaultValue={settings.name} />
          <Field label="Tagline" name="tagline" defaultValue={settings.tagline} />
        </div>

        <div>
          <label className="label">About</label>
          <textarea name="about" rows={4} defaultValue={settings.about} className="field resize-none" maxLength={2000} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Address" name="address" defaultValue={settings.address} />
          <Field label="Phone" name="phone" defaultValue={settings.phone} />
          <Field label="Email" name="email" type="email" defaultValue={settings.email} />
          <Field label="Instagram URL" name="instagram" defaultValue={settings.instagram} />
          <Field label="Facebook URL" name="facebook" defaultValue={settings.facebook} />
          <Field label="Google Map embed URL" name="mapEmbed" defaultValue={settings.mapEmbed} />
        </div>

        <div>
          <h3 className="mb-2 font-display text-lg text-graphite">Booking rules</h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Field label="Slot step (min)" name="slotStepMin" type="number" defaultValue={settings.slotStepMin} />
            <Field label="Buffer (min)" name="bufferMin" type="number" defaultValue={settings.bufferMin} />
            <Field label="Lead time (hrs)" name="leadTimeHours" type="number" defaultValue={settings.leadTimeHours} />
            <Field label="Max advance (days)" name="maxAdvanceDays" type="number" defaultValue={settings.maxAdvanceDays} />
          </div>
          <p className="mt-1.5 font-sans text-xs text-ash">
            Buffer is added after every appointment for clean-up, so the next booking can&apos;t start too soon.
          </p>
        </div>

        <div>
          <h3 className="mb-2 font-display text-lg text-graphite">Opening hours</h3>
          <div className="space-y-2">
            {WEEKDAYS.map((day, i) => (
              <div key={i} className="flex flex-wrap items-center gap-3 rounded-lg border border-graphite/10 bg-white/60 px-3 py-2">
                <span className="w-24 font-sans text-sm font-medium text-graphite">{day}</span>
                <label className="flex items-center gap-1.5 font-sans text-xs text-ash">
                  <input type="checkbox" name={`closed_${i}`} defaultChecked={settings.hours[i].closed} className="h-4 w-4 accent-[#6E2233]" />
                  Closed
                </label>
                <input type="time" name={`open_${i}`} defaultValue={settings.hours[i].open} className="field !w-32 !py-1.5" />
                <span className="text-ash">–</span>
                <input type="time" name={`close_${i}`} defaultValue={settings.hours[i].close} className="field !w-32 !py-1.5" />
              </div>
            ))}
          </div>
        </div>

        <SubmitButton className="btn-primary">Save settings</SubmitButton>
        <Feedback state={state} />
      </form>

      <div className="lg:sticky lg:top-28 lg:self-start">
        <form action={pwAction} className="card">
          <h3 className="mb-4 font-display text-xl text-graphite">Change password</h3>
          <label className="label">Current password</label>
          <input name="current" type="password" className="field mb-3" autoComplete="current-password" required />
          <label className="label">New password</label>
          <input name="next" type="password" className="field mb-4" autoComplete="new-password" required minLength={8} />
          <SubmitButton className="btn-primary w-full">Update password</SubmitButton>
          <Feedback state={pwState} />
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
}: {
  label: string;
  name: string;
  defaultValue: string | number;
  type?: string;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <input name={name} type={type} defaultValue={defaultValue} className="field" />
    </div>
  );
}
