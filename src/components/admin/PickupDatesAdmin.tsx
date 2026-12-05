"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { saveAdminConfig } from "@/components/admin/config-api";
import type { AdminLocation, AppConfig, OpenDate } from "@/lib/admin-types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function PickupDatesAdmin({ initial }: { initial: AppConfig }) {
  const [config, setConfig] = useState(initial);
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState(initial.openDates[0]?.date ?? format(new Date(), "yyyy-MM-dd"));
  const [sheetOpen, setSheetOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const byDate = useMemo(() => new Map(config.openDates.map((d) => [d.date, d])), [config.openDates]);
  const sel = byDate.get(selected);
  const activeIds = config.locations.filter((l) => l.active).map((l) => l.id);

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month)),
    end: endOfWeek(endOfMonth(month)),
  });

  const upcoming = config.openDates.filter(
    (d) => d.date >= format(today, "yyyy-MM-dd") && d.locations.some((id) => activeIds.includes(id)),
  );
  const openThisMonth = config.openDates.filter((d) => isSameMonth(parseISO(d.date), month)).length;

  async function persist(next: AppConfig) {
    setConfig(next);
    setSaving(true);
    try {
      const saved = await saveAdminConfig(next);
      setConfig(saved);
    } finally {
      setSaving(false);
    }
  }

  function setDates(dates: OpenDate[]) {
    const sorted = [...dates].sort((a, b) => a.date.localeCompare(b.date));
    void persist({ ...config, openDates: sorted });
  }

  function toggleOpen() {
    if (sel) setDates(config.openDates.filter((d) => d.date !== selected));
    else setDates([...config.openDates, { date: selected, locations: activeIds }]);
  }

  function toggleLocation(id: string) {
    if (!sel) return;
    const has = sel.locations.includes(id);
    const nextLocs = has ? sel.locations.filter((l) => l !== id) : [...sel.locations, id];
    setDates(config.openDates.map((d) => (d.date === selected ? { ...d, locations: nextLocs } : d)));
  }

  return (
    <AdminShell>
      <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8 lg:py-10">
        <SavingBanner saving={saving} />
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Pickup dates</h1>
        <p className="mt-1 max-w-xl text-ink-soft">
          Pick the days you&apos;re open. Customers can only choose these dates at checkout.
        </p>

        <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
          <section className="min-w-0 rounded-2xl border border-line bg-paper p-4 sm:p-6">
            <CalendarHeader month={month} openThisMonth={openThisMonth} onPrev={() => setMonth(addMonths(month, -1))} onNext={() => setMonth(addMonths(month, 1))} />
            <div className="mt-5 grid grid-cols-7 text-center text-xs font-semibold text-ink-soft sm:text-sm">
              {WEEKDAYS.map((w) => (
                <div key={w} className="pb-2">
                  <span className="sm:hidden">{w[0]}</span>
                  <span className="hidden sm:inline">{w}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {days.map((day) => {
                const iso = format(day, "yyyy-MM-dd");
                const open = byDate.get(iso);
                const inMonth = isSameMonth(day, month);
                const past = isBefore(day, today);
                const isSel = iso === selected;
                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={past || !inMonth}
                    onClick={() => {
                      setSelected(iso);
                      setSheetOpen(true);
                    }}
                    aria-pressed={isSel}
                    className={`relative flex aspect-square flex-col items-center justify-center gap-1 rounded-lg p-1 text-center transition-colors sm:aspect-[4/3] sm:items-start sm:justify-between sm:p-2 sm:text-left ${
                      !inMonth
                        ? "invisible"
                        : past
                          ? "cursor-not-allowed text-line"
                          : open
                            ? "bg-moss text-cream hover:bg-moss-dark"
                            : "bg-shell text-ink hover:bg-yolk-soft"
                    } ${isSel ? "ring-2 ring-ink ring-offset-1 ring-offset-paper sm:ring-offset-2" : ""}`}
                  >
                    <span className="text-sm font-bold sm:text-base">{format(day, "d")}</span>
                    {open && inMonth && (
                      <span className="hidden text-xs leading-tight font-semibold text-cream/90 sm:block">
                        {open.locations.length} {open.locations.length === 1 ? "spot" : "spots"}
                      </span>
                    )}
                    {open && inMonth && <span className="h-1.5 w-1.5 rounded-full bg-cream sm:hidden" />}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-sm text-ink-soft lg:hidden">Tap a day to open or close it.</p>
            <CalendarLegend />
          </section>

          <DatesSidebar
            selected={selected}
            sel={sel}
            locations={config.locations}
            upcoming={upcoming}
            onToggleOpen={toggleOpen}
            onToggleLocation={toggleLocation}
            onPickDate={(iso) => {
              setSelected(iso);
              setMonth(startOfMonth(parseISO(iso)));
            }}
          />
        </div>
      </div>

      {sheetOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
          <button type="button" className="absolute inset-0 bg-ink/40" aria-label="Close" onClick={() => setSheetOpen(false)} />
          <section className="relative max-h-[85%] overflow-y-auto rounded-t-3xl bg-paper px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
            <div className="flex items-start justify-between gap-3">
              <DayTitle iso={selected} />
              <button type="button" aria-label="Close" onClick={() => setSheetOpen(false)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-shell">
                <X className="h-5 w-5" />
              </button>
            </div>
            <DayControls sel={sel} locations={config.locations} onToggleOpen={toggleOpen} onToggleLocation={toggleLocation} />
            <button type="button" onClick={() => setSheetOpen(false)} className="mt-5 w-full rounded-xl bg-ink py-3.5 font-bold text-cream">
              Done
            </button>
          </section>
        </div>
      )}
    </AdminShell>
  );
}

function SavingBanner({ saving }: { saving: boolean }) {
  return saving ? <p className="mb-2 text-sm font-semibold text-moss">Saving…</p> : null;
}

function CalendarHeader({
  month,
  openThisMonth,
  onPrev,
  onNext,
}: {
  month: Date;
  openThisMonth: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-xl font-bold sm:text-2xl">{format(month, "MMMM yyyy")}</h2>
        <p className="text-sm text-ink-soft">
          {openThisMonth === 0 ? "No pickup days yet" : `${openThisMonth} pickup ${openThisMonth === 1 ? "day" : "days"}`}
        </p>
      </div>
      <div className="flex shrink-0 gap-1">
        <IconButton label="Previous month" onClick={onPrev}>
          <ChevronLeft className="h-5 w-5" />
        </IconButton>
        <IconButton label="Next month" onClick={onNext}>
          <ChevronRight className="h-5 w-5" />
        </IconButton>
      </div>
    </div>
  );
}

function CalendarLegend() {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-soft lg:mt-4">
      <span className="inline-flex items-center gap-2">
        <span className="h-3 w-3 rounded bg-moss" /> Open for pickup
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="h-3 w-3 rounded bg-shell ring-1 ring-line" /> Closed
      </span>
    </div>
  );
}

function DatesSidebar({
  selected,
  sel,
  locations,
  upcoming,
  onToggleOpen,
  onToggleLocation,
  onPickDate,
}: {
  selected: string;
  sel?: OpenDate;
  locations: AdminLocation[];
  upcoming: OpenDate[];
  onToggleOpen: () => void;
  onToggleLocation: (id: string) => void;
  onPickDate: (iso: string) => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <section className="hidden rounded-2xl border border-line bg-paper p-5 lg:block">
        <DayTitle iso={selected} />
        <DayControls sel={sel} locations={locations} onToggleOpen={onToggleOpen} onToggleLocation={onToggleLocation} />
      </section>
      <section className="px-1">
        <h2 className="font-bold">What customers see</h2>
        <p className="text-sm text-ink-soft">Upcoming dates on the checkout screen</p>
        {upcoming.length === 0 ? (
          <p className="mt-3 rounded-lg bg-yolk-soft px-3 py-2 text-sm font-semibold">
            No upcoming dates. Customers can&apos;t pre-order right now.
          </p>
        ) : (
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
            {upcoming.slice(0, 6).map((d) => (
              <li key={d.date}>
                <button
                  type="button"
                  onClick={() => onPickDate(d.date)}
                  className="w-full rounded-xl border-2 border-line bg-paper px-3 py-2 text-center transition-colors hover:border-ink"
                >
                  <span className="block text-sm text-ink-soft">{format(parseISO(d.date), "EEEE")}</span>
                  <span className="block font-bold">{format(parseISO(d.date), "MMM d")}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function DayTitle({ iso }: { iso: string }) {
  const d = parseISO(iso);
  return (
    <>
      <p className="text-sm text-ink-soft">{format(d, "EEEE")}</p>
      <h2 className="text-2xl font-bold">{format(d, "MMMM d, yyyy")}</h2>
    </>
  );
}

function DayControls({
  sel,
  locations,
  onToggleOpen,
  onToggleLocation,
}: {
  sel?: OpenDate;
  locations: AdminLocation[];
  onToggleOpen: () => void;
  onToggleLocation: (id: string) => void;
}) {
  return (
    <>
      <label className="mt-4 flex cursor-pointer items-center justify-between gap-4 rounded-xl bg-shell px-4 py-3.5">
        <span className="font-semibold">Open for pickups</span>
        <Switch on={!!sel} onClick={onToggleOpen} />
      </label>
      {sel ? (
        <div>
          <h3 className="mt-5 mb-2 text-sm font-semibold text-ink-soft">Pickup spots this day</h3>
          <div className="grid gap-1.5">
            {locations.map((l) => {
              const on = sel.locations.includes(l.id);
              return (
                <button
                  key={l.id}
                  type="button"
                  disabled={!l.active}
                  onClick={() => onToggleLocation(l.id)}
                  className="flex min-h-12 items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-shell disabled:cursor-not-allowed"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 ${
                      on && l.active ? "border-moss bg-moss text-cream" : "border-line bg-paper"
                    }`}
                  >
                    {on && l.active && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block font-semibold ${l.active ? "" : "text-ink-soft"}`}>{l.name}</span>
                    <span className="block text-sm text-ink-soft">
                      {l.active ? `${l.area} · ${l.time}` : "Paused in Locations"}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          {sel.locations.length === 0 && (
            <p role="alert" className="mt-3 rounded-lg bg-yolk-soft px-3 py-2 text-sm font-semibold">
              Pick at least one spot, or customers won&apos;t see this day.
            </p>
          )}
        </div>
      ) : (
        <p className="mt-4 text-sm text-ink-soft">Closed. Customers can&apos;t pick this day.</p>
      )}
    </>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-paper transition-colors hover:bg-shell sm:h-9 sm:w-9"
    >
      {children}
    </button>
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
      <span
        className={`absolute top-0.5 h-6 w-6 rounded-full bg-paper shadow transition-transform ${on ? "translate-x-[22px]" : "translate-x-0.5"}`}
      />
    </button>
  );
}
