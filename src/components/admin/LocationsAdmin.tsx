"use client";

import { Check, ChevronLeft, ChevronRight, MapPin, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { saveAdminConfig } from "@/components/admin/config-api";
import type { AdminLocation, AppConfig } from "@/lib/admin-types";

const INPUT =
  "w-full rounded-lg border border-line bg-shell px-3 py-2.5 text-base text-ink outline-none transition-colors placeholder:text-ink-soft/70 focus:border-ink focus:bg-paper";

const TIMES = [
  "7:00 AM", "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM",
];

export function LocationsAdmin({ initial }: { initial: AppConfig }) {
  const [config, setConfig] = useState(initial);
  const [selectedId, setSelectedId] = useState(initial.locations[0]?.id ?? "");
  const current = config.locations.find((l) => l.id === selectedId) ?? config.locations[0];
  const [draft, setDraft] = useState<AdminLocation | undefined>(current);
  const [savedFlash, setSavedFlash] = useState(false);
  const [detail, setDetail] = useState(false);
  const [saving, setSaving] = useState(false);

  async function persist(next: AppConfig) {
    setConfig(next);
    setSaving(true);
    try {
      const saved = await saveAdminConfig(next);
      setConfig(saved);
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1800);
    } finally {
      setSaving(false);
    }
  }

  function open(l: AdminLocation) {
    setSelectedId(l.id);
    setDraft(l);
    setDetail(true);
  }

  const dirty = !!draft && !!current && JSON.stringify(draft) !== JSON.stringify(current);
  const incomplete = !!draft && (!draft.name.trim() || !draft.address.trim());

  function save() {
    if (!draft || incomplete) return;
    const next = {
      ...config,
      locations: config.locations.map((l) => (l.id === draft.id ? draft : l)),
    };
    void persist(next);
  }

  function add() {
    const fresh: AdminLocation = {
      id: `new-${Date.now()}`,
      name: "New pickup spot",
      area: "",
      address: "",
      time: "12:00 PM",
      spot: "",
      active: false,
      lat: 49.25,
      lng: -123.1,
    };
    const next = { ...config, locations: [...config.locations, fresh] };
    setConfig(next);
    open(fresh);
  }

  function remove() {
    if (!current) return;
    const nextLocs = config.locations.filter((l) => l.id !== current.id);
    void persist({ ...config, locations: nextLocs });
    if (nextLocs[0]) open(nextLocs[0]);
    else setDraft(undefined);
    setDetail(false);
  }

  function set(patch: Partial<AdminLocation>) {
    if (!draft) return;
    setDraft({ ...draft, ...patch });
  }

  const saveActions = (
    <div className="flex items-center justify-end gap-3">
      {savedFlash && (
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-moss">
          <Check className="h-4 w-4" /> Saved
        </span>
      )}
      {saving && <span className="text-sm text-ink-soft">Saving…</span>}
      <button
        type="button"
        onClick={save}
        disabled={!dirty || incomplete}
        className="min-h-11 rounded-xl bg-moss px-5 py-2.5 font-bold text-cream transition-colors hover:bg-moss-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-soft"
      >
        Save changes
      </button>
    </div>
  );

  return (
    <AdminShell footer={detail && draft ? saveActions : undefined}>
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-8 sm:py-6 lg:py-10">
        {detail && (
          <button
            type="button"
            onClick={() => setDetail(false)}
            className="-ml-2 mb-3 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-ink-soft lg:hidden"
          >
            <ChevronLeft className="h-5 w-5" /> All locations
          </button>
        )}
        <div className={`flex-wrap items-end justify-between gap-4 ${detail ? "hidden lg:flex" : "flex"}`}>
          <div className="min-w-0">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Locations</h1>
            <p className="mt-1 max-w-xl text-ink-soft">
              Where customers collect their eggs. Changes show at checkout as soon as you save.
            </p>
          </div>
          <button
            type="button"
            onClick={add}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-ink bg-paper px-4 py-2 font-semibold transition-colors hover:bg-shell"
          >
            <Plus className="h-4 w-4" /> Add location
          </button>
        </div>

        <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-8">
          <ul className={`content-start gap-1.5 ${detail ? "hidden lg:grid" : "grid"}`}>
            {config.locations.map((l) => {
              const on = l.id === current?.id;
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => open(l)}
                    className={`flex w-full items-start gap-3 rounded-xl px-3 py-3.5 text-left transition-colors max-lg:border max-lg:border-line max-lg:bg-paper ${
                      on ? "lg:bg-ink lg:text-cream" : "lg:hover:bg-shell"
                    }`}
                  >
                    <MapPin className={`mt-0.5 h-5 w-5 shrink-0 text-moss ${on ? "lg:text-yolk" : ""}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{l.name || "Untitled"}</span>
                      <span className={`block truncate text-sm text-ink-soft ${on ? "lg:text-cream/75" : ""}`}>
                        {l.address || "No address yet"}
                      </span>
                    </span>
                    {!l.active && (
                      <span className={`shrink-0 rounded-md bg-yolk-soft px-2 py-0.5 text-xs font-semibold ${on ? "lg:bg-cream/15 lg:text-cream" : ""}`}>
                        Hidden
                      </span>
                    )}
                    <ChevronRight className="mt-0.5 h-5 w-5 shrink-0 text-ink-soft lg:hidden" />
                  </button>
                </li>
              );
            })}
          </ul>

          {draft ? (
            <section className={`min-w-0 rounded-2xl border border-line bg-paper p-4 sm:p-7 ${detail ? "" : "hidden lg:block"}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="min-w-0 truncate text-2xl font-bold">{draft.name || "Untitled"}</h2>
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold whitespace-nowrap">
                  {draft.active ? "Shown to customers" : "Hidden from customers"}
                  <Switch on={draft.active} onClick={() => set({ active: !draft.active })} />
                </label>
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Field label="Name">
                  <input value={draft.name} onChange={(e) => set({ name: e.target.value })} className={INPUT} />
                </Field>
                <Field label="City">
                  <input value={draft.area} onChange={(e) => set({ area: e.target.value })} placeholder="e.g. Burnaby" className={INPUT} />
                </Field>
                <Field label="Pickup address" wide>
                  <input value={draft.address} onChange={(e) => set({ address: e.target.value })} placeholder="Street, city, province" className={INPUT} />
                </Field>
                <Field label="Pickup time">
                  <select value={draft.time} onChange={(e) => set({ time: e.target.value })} className={INPUT}>
                    {TIMES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </Field>
                <Field label="How to find us" hint="Shown under the map at checkout" wide>
                  <textarea value={draft.spot} onChange={(e) => set({ spot: e.target.value })} rows={3} placeholder="e.g. Egg cooler by the main entrance" className={`${INPUT} resize-none`} />
                </Field>
              </div>
              {incomplete && (
                <p role="alert" className="mt-5 rounded-lg bg-yolk-soft px-3 py-2 text-sm font-semibold">
                  Add a name and address before saving.
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                <button type="button" onClick={remove} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-clay hover:bg-shell">
                  <Trash2 className="h-4 w-4" /> Remove location
                </button>
                <div className="hidden lg:block">{saveActions}</div>
              </div>
            </section>
          ) : (
            <p className="rounded-2xl border border-line bg-paper p-6 text-ink-soft">No pickup locations. Add one so customers can order.</p>
          )}
        </div>
      </div>
    </AdminShell>
  );
}

function Field({ label, hint, wide, children }: { label: string; hint?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`block min-w-0 ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="text-sm font-semibold">{label}</span>
        {hint && <span className="text-xs text-ink-soft">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function Switch({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-moss" : "bg-line"}`}
    >
      <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-paper shadow transition-transform ${on ? "translate-x-[22px]" : "translate-x-0.5"}`} />
    </button>
  );
}