'use client'

import React, { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { MotionConfig, motion } from 'framer-motion'

import { PACKS, lineTotal } from '@/lib/eggs'
import { EASE, tap, tapTransition, RadioDot } from '@/lib/motion'
import { PickupMap, PICKUP_LOCATIONS, type PickupLocation } from '@/lib/components/PickupMap'

export type CheckoutPayload = {
  name: string
  phone: string
  trays: number
  dozens: number
  pickup_date: string
  pickup_location: string
  notes: string
}

type CheckoutDate = { id: string; day: string; date: string; locationIds?: string[] }
type Step = 'pickup' | 'details'

type Props = {
  state?: 'default' | 'error' | 'sending' | 'confirmed'
  trays?: number
  dozens?: number
  dates?: CheckoutDate[]
  locations?: PickupLocation[]
  initialName?: string
  initialPhone?: string
  onBack?: () => void
  onConfirm?: (payload: CheckoutPayload) => void | Promise<void>
  onDone?: () => void
  onOrders?: () => void
}

const FALLBACK_DATES: CheckoutDate[] = [{ id: '2026-12-23', day: 'Wednesday', date: 'Dec 23' }]

export default function Checkout(props: Props) {
  const {
    state = 'default',
    trays = 1,
    dozens = 0,
    dates: propDates,
    locations: propLocations,
    initialName = '',
    initialPhone = '',
    onBack,
    onConfirm,
    onDone,
    onOrders,
  } = props

  const dates = propDates?.length ? propDates : FALLBACK_DATES
  const locations = propLocations?.length ? propLocations : PICKUP_LOCATIONS

  const [step, setStep] = useState<Step>('pickup')
  const [date, setDate] = useState(dates[0]?.id ?? '')
  const [locationId, setLocationId] = useState(locations[0]?.id ?? '')
  const [name, setName] = useState(initialName)
  const [phone, setPhone] = useState(initialPhone)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!dates.some((d) => d.id === date) && dates[0]) setDate(dates[0].id)
  }, [dates, date])

  useEffect(() => {
    const chosen = dates.find((d) => d.id === date)
    const allowed = chosen?.locationIds?.length
      ? locations.filter((l) => chosen.locationIds!.includes(l.id))
      : locations
    if (!allowed.some((l) => l.id === locationId) && allowed[0]) setLocationId(allowed[0].id)
  }, [date, dates, locations, locationId])

  const chosenDate = dates.find((d) => d.id === date) ?? dates[0]
  const allowedLocations = chosenDate?.locationIds?.length
    ? locations.filter((l) => chosenDate.locationIds!.includes(l.id))
    : locations
  const place = allowedLocations.find((l) => l.id === locationId) ?? allowedLocations[0] ?? locations[0]
  const pickup = chosenDate ? `${chosenDate.day}, ${chosenDate.date}` : ''

  const qty: Record<string, number> = { tray: trays, dozen: dozens }
  const lines = PACKS.filter((p) => (qty[p.id] ?? 0) > 0)
  const total = lines.reduce((s, p) => s + lineTotal(p, qty[p.id]), 0)
  const eggs = lines.reduce((s, p) => s + p.count * qty[p.id], 0)
  const phoneDigits = phone.replace(/\D/g, '')
  const ready = name.trim().length > 1 && phoneDigits.length >= 10
  const summary = lines.map((p) => `${qty[p.id]} × ${p.name.toLowerCase()}`).join(' + ')
  const canContinuePickup = Boolean(chosenDate && place)

  if (state === 'confirmed') {
    return (
      <MotionConfig reducedMotion="user">
        <div className="flex h-dvh flex-col bg-cream font-sans text-ink">
          <motion.div
            initial="hidden"
            animate="shown"
            variants={{ shown: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } }}
            className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 text-center"
          >
            <motion.div
              variants={{ hidden: { opacity: 0, scale: 0.96 }, shown: { opacity: 1, scale: 1 } }}
              transition={{ duration: 0.25, ease: EASE }}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-leaf text-white"
            >
              <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <motion.path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.28, delay: 0.15, ease: EASE }}
                />
              </svg>
            </motion.div>
            <motion.h1 variants={RISE} transition={RISE_T} className="mt-5 font-display text-[34px] leading-tight">
              Your eggs are reserved
            </motion.h1>
            <motion.p variants={RISE} transition={RISE_T} className="mt-3 max-w-sm text-lg text-ink-soft">
              {summary} ({eggs} eggs) will be waiting for you on {pickup} at {place?.time}, {place?.name}. Pay ${total} at pickup.
            </motion.p>
            {notes.trim() ? (
              <motion.p variants={RISE} transition={RISE_T} className="mt-3 max-w-sm text-sm text-ink-soft">
                Note: {notes.trim()}
              </motion.p>
            ) : null}
          </motion.div>
          <div className="shrink-0 border-t-2 border-ink bg-shell px-5 py-4">
            <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
              <motion.button whileTap={tap} transition={tapTransition} onClick={onDone} className="rounded-xl border-2 border-ink py-3 font-bold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-cream">
                Back to shop
              </motion.button>
              <motion.button whileTap={tap} transition={tapTransition} onClick={onOrders} className="rounded-xl bg-ink py-3 font-bold whitespace-nowrap text-cream transition-colors duration-150 ease-out hover:bg-ink/90">
                View order
              </motion.button>
            </div>
          </div>
        </div>
      </MotionConfig>
    )
  }

  if (step === 'pickup') {
    return (
      <MotionConfig reducedMotion="user">
        <div className="flex h-dvh flex-col bg-cream font-sans text-ink">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-xl px-5 pt-5 pb-8 sm:px-8">
              <motion.button whileTap={tap} transition={tapTransition} onClick={onBack} className="-ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-2 font-semibold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-shell">
                <ArrowLeft className="h-4 w-4" /> Edit order
              </motion.button>

              <h1 className="mt-3 font-display text-[34px] leading-[1.05] sm:text-5xl">Pickup</h1>
              <p className="mt-2 text-ink-soft">Choose a date and spot. Time might vary on the day of delivery.</p>

              <section className="mt-8">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2 className="text-lg font-bold">Pickup date</h2>
                  <p className="text-right text-sm text-ink-soft">
                    {place?.name} pickups at {place?.time}
                    <span className="mt-0.5 block text-xs">Time might vary on the day of delivery</span>
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {dates.map((d) => {
                    const on = d.id === date
                    return (
                      <motion.button key={d.id} whileTap={tap} transition={tapTransition} onClick={() => setDate(d.id)} aria-pressed={on} className={`relative rounded-xl border-2 px-3 py-3 text-center transition-colors duration-200 ease-out ${on ? 'border-ink text-cream' : 'border-line bg-paper hover:border-ink-soft'}`}>
                        {on && <motion.span layoutId="checkout-date" transition={{ duration: 0.24, ease: EASE }} className="absolute -inset-0.5 rounded-xl bg-ink" />}
                        <span className="relative block text-sm">{d.day}</span>
                        <span className="relative block font-bold">{d.date}</span>
                      </motion.button>
                    )
                  })}
                </div>
              </section>

              <section className="mt-8">
                <h2 className="mb-3 text-lg font-bold">Pickup location</h2>
                <div role="radiogroup" aria-label="Pickup location" className="mb-4 grid gap-2">
                  {allowedLocations.map((l) => {
                    const on = l.id === place?.id
                    return (
                      <motion.button key={l.id} role="radio" aria-checked={on} whileTap={{ scale: 0.98 }} transition={tapTransition} onClick={() => setLocationId(l.id)} className={`flex items-center gap-3 rounded-xl border-2 bg-paper px-4 py-3 text-left transition-colors duration-150 ease-out ${on ? 'border-ink' : 'border-line hover:border-ink-soft'}`}>
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${on ? 'border-orange' : 'border-line'}`}>
                          <RadioDot on={on} className="h-2.5 w-2.5 rounded-full bg-orange" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-bold">{l.name}</span>
                          <span className="block truncate text-sm text-ink-soft">{l.area}</span>
                        </span>
                        <span className="text-sm font-semibold whitespace-nowrap">{l.time}</span>
                      </motion.button>
                    )
                  })}
                </div>
                {place && <PickupMap location={place} when={`${pickup} · ${place.time}`} />}
              </section>
            </div>
          </div>

          <div className="shrink-0 border-t-2 border-ink bg-shell">
            <div className="mx-auto flex max-w-xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
              <div className="min-w-0">
                <p className="truncate text-sm text-ink-soft">
                  {place?.name} · {chosenDate?.date}
                </p>
                <p className="font-display text-2xl leading-tight">{place?.time}</p>
              </div>
              <motion.button
                whileTap={canContinuePickup ? tap : undefined}
                transition={tapTransition}
                disabled={!canContinuePickup}
                onClick={() => setStep('details')}
                className={`rounded-xl px-6 py-3 font-bold whitespace-nowrap text-white transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-soft disabled:opacity-100 ${
                  canContinuePickup ? 'bg-leaf hover:bg-moss-dark' : 'bg-line text-ink-soft'
                }`}
              >
                Continue
              </motion.button>
            </div>
          </div>
        </div>
      </MotionConfig>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh flex-col bg-cream font-sans text-ink">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-xl px-5 pt-5 pb-8 sm:px-8">
            <motion.button whileTap={tap} transition={tapTransition} onClick={() => setStep('pickup')} className="-ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-2 font-semibold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-shell">
              <ArrowLeft className="h-4 w-4" /> Change pickup
            </motion.button>

            <h1 className="mt-3 font-display text-[34px] leading-[1.05] sm:text-5xl">Almost done</h1>
            <p className="mt-2 text-ink-soft">Confirm your order and who&apos;s picking up. You pay when you collect.</p>

            <section className="mt-6 rounded-2xl border-2 border-ink bg-paper p-4">
              <h2 className="text-sm font-semibold text-ink-soft">Order summary</h2>
              <ul className="mt-2 divide-y divide-line">
                {lines.map((p) => (
                  <li key={p.id} className="flex items-baseline justify-between gap-4 py-2">
                    <span>
                      <span className="font-bold">{qty[p.id]} × {p.name}</span>{' '}
                      <span className="text-ink-soft">({p.count * qty[p.id]} eggs)</span>
                    </span>
                    <span className="font-semibold">${lineTotal(p, qty[p.id])}</span>
                  </li>
                ))}
                <li className="flex items-baseline justify-between gap-4 py-2">
                  <span>
                    <span className="font-bold">{place?.name}</span>{' '}
                    <span className="text-ink-soft">
                      · {chosenDate?.date} · {place?.time}
                    </span>
                  </span>
                </li>
              </ul>
              <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3">
                <span className="font-semibold">Pay at pickup</span>
                <span className="font-display text-2xl">${total}</span>
              </div>
            </section>

            <section className="mt-8 grid gap-4">
              <h2 className="text-lg font-bold">Your details</h2>
              <label className="block">
                <span className="mb-1.5 block font-semibold">Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  className="w-full rounded-xl border-2 border-line bg-paper px-4 py-3 text-ink outline-none placeholder:text-ink-soft/50 focus:border-ink"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block font-semibold">Mobile</span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(604) 555-0000"
                  inputMode="tel"
                  autoComplete="tel"
                  className="w-full rounded-xl border-2 border-line bg-paper px-4 py-3 text-ink outline-none placeholder:text-ink-soft/50 focus:border-ink"
                />
                <span className="mt-1.5 block text-sm text-ink-soft">We text you when your eggs are ready</span>
              </label>
              <label className="block">
                <span className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="font-semibold">Special requests</span>
                  <span className="text-sm font-medium text-ink-soft">Optional</span>
                </span>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value.slice(0, 500))}
                  rows={3}
                  placeholder="Duck eggs, salmon, allergy note…"
                  className="w-full resize-none rounded-xl border-2 border-line bg-paper px-4 py-3 text-ink outline-none placeholder:text-ink-soft/50 focus:border-ink"
                />
                <span className="mt-1.5 block text-sm text-ink-soft">We’ll do our best — availability varies.</span>
              </label>
            </section>

            {state === 'error' && (
              <p role="alert" className="mt-4 rounded-xl bg-yolk-soft px-4 py-3 text-sm font-semibold text-ink">
                Add a mobile number so we can reach you on pickup day.
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0 border-t-2 border-ink bg-shell">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <div className="min-w-0">
              <p className="truncate text-sm text-ink-soft">
                {eggs} eggs · {chosenDate?.date}
              </p>
              <p className="font-display text-2xl leading-tight">${total}</p>
            </div>
            <motion.button
              whileTap={ready && state !== 'sending' ? tap : undefined}
              transition={tapTransition}
              disabled={!ready || state === 'sending'}
              onClick={() =>
                onConfirm?.({
                  name: name.trim(),
                  phone: phone.trim(),
                  trays,
                  dozens,
                  pickup_date: date,
                  pickup_location: locationId,
                  notes: notes.trim(),
                })
              }
              className={`rounded-xl px-6 py-3 font-bold whitespace-nowrap text-white transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-soft disabled:opacity-100 ${
                ready ? 'bg-leaf hover:bg-moss-dark' : 'bg-line text-ink-soft'
              }`}
            >
              {state === 'sending' ? 'Reserving…' : ready ? 'Complete order' : 'Confirm order'}
            </motion.button>
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}

const RISE = { hidden: { opacity: 0, y: 8 }, shown: { opacity: 1, y: 0 } }
const RISE_T = { duration: 0.25, ease: EASE }
