'use client'

import React, { useState } from 'react'
import { ChevronLeft, ChevronRight, Check, X } from 'lucide-react'
import { MotionConfig, motion, AnimatePresence } from 'framer-motion'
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
} from 'date-fns'

import { AdminShell } from '@/lib/components/AdminShell'
import { ADMIN_LOCATIONS, OPEN_DATES, type AdminLocation, type OpenDate } from '@/lib/admin'
import { EASE, tap, tapTransition } from '@/lib/motion'

type Props = Partial<typeof args> & {
  dates?: OpenDate[]
  locations?: AdminLocation[]
  onChangeDates?: (dates: OpenDate[]) => void
  onNavigate?: (s: 'dates' | 'locations') => void
}

export default function PickupDates(props: Props) {
  const { month: initialMonth, selected: initialSelected, onChangeDates, onNavigate } = { ...args, ...props }
  const locations = props.locations ?? ADMIN_LOCATIONS
  const [dates, setDatesState] = useState<OpenDate[]>(props.dates ?? OPEN_DATES)
  const [month, setMonth] = useState(() => parseISO(`${initialMonth}-01`))
  const [selected, setSelected] = useState(initialSelected)
  // Phones edit the day in a bottom sheet; desktop shows the panel beside the calendar.
  const [sheetOpen, setSheetOpen] = useState(false)

  const setDates = (next: OpenDate[]) => {
    const sorted = [...next].sort((a, b) => a.date.localeCompare(b.date))
    setDatesState(sorted)
    onChangeDates?.(sorted)
  }

  const today = parseISO(TODAY)
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month)),
    end: endOfWeek(endOfMonth(month)),
  })
  const byDate = new Map(dates.map((d) => [d.date, d]))
  const sel = byDate.get(selected)
  const activeIds = locations.filter((l) => l.active).map((l) => l.id)
  const upcoming = dates.filter((d) => d.date >= TODAY && d.locations.some((id) => activeIds.includes(id)))
  const openThisMonth = dates.filter((d) => isSameMonth(parseISO(d.date), month)).length

  const toggleOpen = () => {
    if (sel) setDates(dates.filter((d) => d.date !== selected))
    else setDates([...dates, { date: selected, locations: activeIds }])
  }
  const toggleLocation = (id: string) => {
    if (!sel) return
    const has = sel.locations.includes(id)
    const nextLocs = has ? sel.locations.filter((l) => l !== id) : [...sel.locations, id]
    setDates(dates.map((d) => (d.date === selected ? { ...d, locations: nextLocs } : d)))
  }

  return (
    <MotionConfig reducedMotion="user">
      <AdminShell current="dates" onNavigate={onNavigate}>
        <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8 lg:py-10">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Pickup dates</h1>
          <p className="mt-1 max-w-xl text-ink-soft">
            Pick the days you're open. Customers can only choose these dates at checkout.
          </p>

          <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
            {/* Calendar */}
            <section className="min-w-0 rounded-2xl border border-line bg-paper p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-xl font-bold sm:text-2xl">{format(month, 'MMMM yyyy')}</h2>
                  <p className="text-sm text-ink-soft">
                    {openThisMonth === 0 ? 'No pickup days yet' : `${openThisMonth} pickup ${openThisMonth === 1 ? 'day' : 'days'}`}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <IconButton label="Previous month" onClick={() => setMonth(addMonths(month, -1))}>
                    <ChevronLeft className="h-5 w-5" />
                  </IconButton>
                  <IconButton label="Next month" onClick={() => setMonth(addMonths(month, 1))}>
                    <ChevronRight className="h-5 w-5" />
                  </IconButton>
                </div>
              </div>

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
                  const iso = format(day, 'yyyy-MM-dd')
                  const open = byDate.get(iso)
                  const inMonth = isSameMonth(day, month)
                  const past = isBefore(day, today)
                  const isSel = iso === selected
                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled={past || !inMonth}
                      onClick={() => {
                        setSelected(iso)
                        setSheetOpen(true)
                      }}
                      aria-pressed={isSel}
                      aria-label={`${format(day, 'EEEE, MMMM d')}${open ? ', open for pickup' : ''}`}
                      className={`relative flex aspect-square flex-col items-center justify-center gap-1 rounded-lg p-1 text-center sm:items-start sm:justify-between sm:p-2 sm:text-left transition-colors duration-150 ease-out sm:aspect-[4/3] sm:p-2 ${
                        !inMonth
                          ? 'invisible'
                          : past
                            ? 'cursor-not-allowed text-line'
                            : open
                              ? 'bg-moss text-cream hover:bg-moss-dark'
                              : 'bg-shell text-ink hover:bg-yolk-soft'
                      } ${isSel ? 'ring-2 ring-ink ring-offset-1 ring-offset-paper sm:ring-offset-2' : ''}`}
                    >
                      <span className="text-sm font-bold sm:text-base">{format(day, 'd')}</span>
                      {open && inMonth && (
                        <span className="hidden text-xs leading-tight font-semibold text-cream/90 sm:block">
                          {open.locations.length} {open.locations.length === 1 ? 'spot' : 'spots'}
                        </span>
                      )}
                      {open && inMonth && <span className="h-1.5 w-1.5 rounded-full bg-cream sm:hidden" />}
                    </button>
                  )
                })}
              </div>

              <p className="mt-4 text-sm text-ink-soft lg:hidden">Tap a day to open or close it.</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-soft lg:mt-4">
                <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded bg-moss" /> Open for pickup</span>
                <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded bg-shell ring-1 ring-line" /> Closed</span>
              </div>
            </section>

            {/* Selected day + customer preview */}
            <div className="flex min-w-0 flex-col gap-6">
              <section className="hidden rounded-2xl border border-line bg-paper p-5 lg:block">
                <p className="text-sm text-ink-soft">{format(parseISO(selected), 'EEEE')}</p>
                <h2 className="text-2xl font-bold">{format(parseISO(selected), 'MMMM d, yyyy')}</h2>
                <DayControls
                  sel={sel}
                  locations={locations}
                  onToggleOpen={toggleOpen}
                  onToggleLocation={toggleLocation}
                />
              </section>

              <section className="px-1">
                <h2 className="font-bold">What customers see</h2>
                <p className="text-sm text-ink-soft">Upcoming dates on the checkout screen</p>
                {upcoming.length === 0 ? (
                  <p className="mt-3 rounded-lg bg-yolk-soft px-3 py-2 text-sm font-semibold">
                    No upcoming dates. Customers can't pre-order right now.
                  </p>
                ) : (
                  <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
                    {upcoming.slice(0, 6).map((d) => (
                      <li key={d.date}>
                        <motion.button
                          type="button"
                          whileTap={tap}
                          transition={tapTransition}
                          onClick={() => {
                            setSelected(d.date)
                            setMonth(startOfMonth(parseISO(d.date)))
                            setSheetOpen(true)
                          }}
                          className="w-full rounded-xl border-2 border-line bg-paper px-3 py-2 text-center transition-colors duration-150 ease-out hover:border-ink"
                        >
                          <span className="block text-sm text-ink-soft">{format(parseISO(d.date), 'EEEE')}</span>
                          <span className="block font-bold">{format(parseISO(d.date), 'MMM d')}</span>
                        </motion.button>
                      </li>
                    ))}
                  </ul>
                )}
                {upcoming.length > 6 && (
                  <p className="mt-2 text-sm text-ink-soft">+ {upcoming.length - 6} more later in the year</p>
                )}
              </section>
            </div>
          </div>
        </div>

        {/* Phone: the chosen day in a bottom sheet */}
        <AnimatePresence>
          {sheetOpen && (
            <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
              <motion.div
                className="absolute inset-0 bg-ink/40"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: EASE }}
                onClick={() => setSheetOpen(false)}
              />
              <motion.section
                role="dialog"
                aria-modal="true"
                aria-label={format(parseISO(selected), 'MMMM d, yyyy')}
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ duration: 0.26, ease: EASE }}
                className="relative max-h-[85%] overflow-y-auto rounded-t-3xl bg-paper px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
              >
                <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-ink-soft">{format(parseISO(selected), 'EEEE')}</p>
                    <h2 className="text-2xl font-bold">{format(parseISO(selected), 'MMMM d, yyyy')}</h2>
                  </div>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={() => setSheetOpen(false)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-shell"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <DayControls
                  sel={sel}
                  locations={locations}
                  onToggleOpen={toggleOpen}
                  onToggleLocation={toggleLocation}
                />
                <motion.button
                  type="button"
                  whileTap={tap}
                  transition={tapTransition}
                  onClick={() => setSheetOpen(false)}
                  className="mt-5 w-full rounded-xl bg-ink py-3.5 font-bold text-cream"
                >
                  Done
                </motion.button>
              </motion.section>
            </div>
          )}
        </AnimatePresence>
      </AdminShell>
    </MotionConfig>
  )
}

function DayControls({
  sel,
  locations,
  onToggleOpen,
  onToggleLocation,
}: {
  sel?: OpenDate
  locations: AdminLocation[]
  onToggleOpen: () => void
  onToggleLocation: (id: string) => void
}) {
  return (
    <>
                <label className="mt-4 flex cursor-pointer items-center justify-between gap-4 rounded-xl bg-shell px-4 py-3.5">
                  <span className="font-semibold">Open for pickups</span>
                  <Switch on={!!sel} onClick={onToggleOpen} />
                </label>

                <AnimatePresence initial={false} mode="wait">
                  {sel ? (
                    <motion.div
                      key="open"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.18, ease: EASE }}
                    >
                      <h3 className="mt-5 mb-2 text-sm font-semibold text-ink-soft">Pickup spots this day</h3>
                      <div className="grid gap-1.5">
                        {locations.map((l) => {
                          const on = sel.locations.includes(l.id)
                          return (
                            <button
                              key={l.id}
                              type="button"
                              disabled={!l.active}
                              onClick={() => onToggleLocation(l.id)}
                              aria-pressed={on}
                              className="flex min-h-12 items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors duration-150 ease-out hover:bg-shell disabled:cursor-not-allowed disabled:hover:bg-transparent"
                            >
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors duration-150 ease-out ${
                                  on && l.active ? 'border-moss bg-moss text-cream' : 'border-line bg-paper'
                                }`}
                              >
                                {on && l.active && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className={`block font-semibold ${l.active ? '' : 'text-ink-soft'}`}>{l.name}</span>
                                <span className="block text-sm text-ink-soft">
                                  {l.active ? `${l.area} · ${l.time}` : 'Paused in Locations'}
                                </span>
                              </span>
                            </button>
                          )
                        })}
                      </div>
                      {sel.locations.length === 0 && (
                        <p role="alert" className="mt-3 rounded-lg bg-yolk-soft px-3 py-2 text-sm font-semibold">
                          Pick at least one spot, or customers won't see this day.
                        </p>
                      )}
                    </motion.div>
                  ) : (
                    <motion.p
                      key="closed"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.18, ease: EASE }}
                      className="mt-4 text-sm text-ink-soft"
                    >
                      Closed. Customers can't pick this day.
                    </motion.p>
                  )}
                </AnimatePresence>
    </>
  )
}

export const args = {
  month: '2026-12',
  selected: '2026-12-23',
}

export const argTypes = {
  month: { control: 'select', options: ['2026-12', '2027-01', '2027-02'] },
  selected: { control: 'text' },
}

const TODAY = '2026-12-05'
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      whileTap={tap}
      transition={tapTransition}
      onClick={onClick}
      className="flex h-11 w-11 items-center justify-center rounded-lg sm:h-9 sm:w-9 border border-line bg-paper transition-colors duration-150 ease-out hover:bg-shell"
    >
      {children}
    </motion.button>
  )
}

function Switch({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-150 ease-out ${on ? 'bg-moss' : 'bg-line'}`}
    >
      <motion.span
        animate={{ x: on ? 22 : 2 }}
        transition={{ duration: 0.18, ease: EASE }}
        className="absolute top-0.5 left-0 h-6 w-6 rounded-full bg-paper shadow"
      />
    </button>
  )
}
