"use client";

export default function CookieSettingsButton() {
  return (
    <button
      className="text-left hover:text-gold-deep"
      onClick={() => window.dispatchEvent(new Event("md:open-cookie-settings"))}
    >
      Cookie settings
    </button>
  );
}
