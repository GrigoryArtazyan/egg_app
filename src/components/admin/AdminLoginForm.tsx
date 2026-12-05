"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.status === 503) {
      setError("Admin password is not configured on the server (ADMIN_PASSWORD).");
      return;
    }
    if (!res.ok) {
      setError("Incorrect password.");
      return;
    }
    router.replace("/admin/dates");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-5 py-12 font-sans text-ink">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-paper p-6 sm:p-8">
        <p className="font-display text-sm tracking-wide text-ink-soft">Abbotsford Farm</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Business admin</h1>
        <p className="mt-2 text-sm text-ink-soft">Sign in to manage pickup dates, locations, and orders.</p>
        <form onSubmit={login} className="mt-6 grid gap-3">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="Admin password"
              className="w-full rounded-xl border-2 border-line bg-shell px-4 py-3 outline-none focus:border-ink"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && (
            <p role="alert" className="rounded-lg bg-yolk-soft px-3 py-2 text-sm font-semibold text-ink">
              {error}
            </p>
          )}
          <button type="submit" className="rounded-xl bg-moss py-3 font-bold text-cream transition-colors hover:bg-moss-dark">
            Sign in
          </button>
        </form>
        <Link href="/" className="mt-5 inline-block text-sm font-semibold text-ink-soft hover:text-ink">
          ← Customer shop
        </Link>
      </div>
    </div>
  );
}