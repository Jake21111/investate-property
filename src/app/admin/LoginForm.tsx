"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bone px-4">
      <form onSubmit={submit} className="card w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="text-2xl text-gold-deep">✦</div>
          <h1 className="mt-2 font-display text-2xl text-graphite">Mr. Dapper</h1>
          <p className="mt-1 font-sans text-sm text-ash">Studio admin</p>
        </div>
        <label className="label" htmlFor="pw">Password</label>
        <input
          id="pw"
          type="password"
          className="field"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
        />
        {error && <p className="mt-3 text-sm text-maroon">{error}</p>}
        <button type="submit" className="btn-primary mt-5 w-full" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
