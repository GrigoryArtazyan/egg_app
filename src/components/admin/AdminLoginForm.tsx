"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function login(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setError("Incorrect password.");
      return;
    }
    router.replace("/admin/dates");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-sm px-5 py-16">
      <h1 className="font-display text-3xl">Admin</h1>
      <p className="mt-2 text-sm text-ink-soft">Sign in to manage pickup dates, locations, and orders.</p>
      <form onSubmit={login} className="mt-6 grid gap-3">
        <input
          type="password"
          placeholder="Admin password"
          className="rounded-xl border-2 border-line px-4 py-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-sm text-clay">{error}</p>}
        <button type="submit" className="rounded-xl bg-ink py-3 font-bold text-cream">
          Sign in
        </button>
      </form>
    </div>
  );
}