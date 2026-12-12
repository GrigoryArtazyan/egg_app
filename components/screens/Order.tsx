'use client'

import React, { useState } from 'react'
import { Minus, Plus, ShoppingBasket, ReceiptText } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'

import { EASE, Ticker, tap, tapTransition } from '@/lib/motion'

import { PACKS, TRAY_DEAL, lineTotal, perEgg, unitPrice, Egg } from '@/lib/eggs'
import { PackPhoto } from './PackPhoto'

const PHOTOS: Record<string, { src: string; alt: string }> = {
  tray: {
    src: '/images/tray.jpg',
    alt: 'A pulp tray of brown free-range eggs',
  },
  dozen: {
    src: '/images/dozen.jpg',
    alt: 'An open carton of a dozen brown free-range eggs',
  },
}

type Props = Partial<typeof args> & {
  onCheckout?: (order: { trays: number; dozens: number }) => void
  onOrders?: () => void
}

export default function Order(props: Props) {
  const { trays, dozens, onCheckout, onOrders } = { ...args, ...props }
  const [qty, setQty] = useState<Record<string, number>>({ tray: trays, dozen: dozens })
  const total = PACKS.reduce((s, p) => s + lineTotal(p, qty[p.id] ?? 0), 0)
  const eggs = PACKS.reduce((s, p) => s + p.count * (qty[p.id] ?? 0), 0)
  const set = (id: string, d: number) =>
    setQty((q) => ({ ...q, [id]: Math.max(0, Math.min(9, (q[id] ?? 0) + d)) }))

  return (
    <MotionConfig reducedMotion="user">
    <div className="flex h-dvh flex-col bg-cream font-sans text-ink">
      <div className="min-h-0 flex-1 overflow-y-auto pb-8">
      <header className="mx-auto flex max-w-5xl items-center gap-3 px-5 pt-6 sm:px-8">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange">
          <Egg className="h-6" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl leading-tight tracking-wide text-ink">Abbotsford Farm Fresh Eggs</p>
          <p className="text-sm text-ink-soft">Free-range · Veggie fed · Pre-order now</p>
        </div>
        <motion.button
          whileTap={tap}
          transition={tapTransition}
          onClick={onOrders}
          aria-label="Your orders"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border-2 border-ink bg-paper px-2.5 py-2 sm:px-3 text-sm font-semibold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-shell"
        >
          <ReceiptText className="h-4 w-4" /> <span className="hidden sm:inline">Your orders</span>
        </motion.button>
      </header>

      <main className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="pt-6 pb-6 sm:pt-14 sm:pb-8">
          <h1 className="font-display text-[34px] leading-[1.05] text-ink sm:text-6xl">
            Pre-order fresh eggs
          </h1>
        </section>

        <section className="grid gap-4 md:grid-cols-2 md:gap-5">
          {PACKS.map((p) => {
            const n = qty[p.id] ?? 0
            const best = p.id === 'tray'
            const price = unitPrice(p, n)
            const deal = price < p.price
            return (
              <article
                key={p.id}
                className={`relative grid grid-rows-[auto_1fr_auto] rounded-2xl border-2 bg-paper p-4 sm:p-6 transition-[border-color,box-shadow] duration-150 ease-out ${
                  n > 0 ? 'border-ink shadow-[4px_4px_0_var(--color-ink)]' : 'border-line'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-3xl leading-none">{p.name}</h2>
                      {best && (
                        <span className="rounded-full bg-yolk px-2.5 py-0.5 text-xs font-bold text-ink">
                          Best value
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-ink-soft sm:text-base">{p.count} eggs</p>
                    {best && (
                      <p className="mt-2 inline-block rounded-lg bg-yolk-soft px-2.5 py-1 text-sm font-semibold text-ink">
                        ${TRAY_DEAL.price} each when you get {TRAY_DEAL.min} or more
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-3xl leading-none">
                      {deal && <span className="mr-1.5 align-middle font-sans text-base font-semibold text-ink-soft line-through">${p.price}</span>}
                      ${price}
                    </p>
                    <p className={`mt-1 text-sm font-semibold ${best ? 'text-leaf' : 'text-ink-soft'}`}>
                      {perEgg(p, price)} / egg
                    </p>
                  </div>
                </div>

                <PackPhoto src={PHOTOS[p.id].src} alt={PHOTOS[p.id].alt} n={n} />

                <div className="h-[52px]">
                  <AnimatePresence mode="wait" initial={false}>
                  {n === 0 ? (
                    <motion.button
                      key="add"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15, ease: EASE }}
                      whileTap={tap}
                      onClick={() => set(p.id, 1)}
                      className="h-full w-full rounded-xl bg-ink px-5 font-semibold whitespace-nowrap text-cream transition-colors duration-150 ease-out hover:bg-ink/90"
                    >
                      Add {p.name.toLowerCase()} · ${p.price}
                    </motion.button>
                  ) : (
                    <motion.div
                      key="stepper"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15, ease: EASE }}
                      className="flex h-full items-center justify-between gap-4"
                    >
                      <span className={`min-w-0 text-sm font-semibold sm:text-base ${best && n >= 1 ? 'text-leaf' : ''}`}>
                        {best && n === 1
                          ? `Add 1 more: $${TRAY_DEAL.price} each`
                          : deal
                            ? `Saving $${(p.price - price) * n}`
                            : 'In your order'}
                      </span>
                      <div className="flex items-center gap-1 rounded-xl border-2 border-ink">
                        <motion.button whileTap={tap} transition={tapTransition} aria-label="Remove one" onClick={() => set(p.id, -1)} className="p-3 transition-colors duration-150 hover:bg-cream">
                          <Minus className="h-4 w-4" />
                        </motion.button>
                        <Ticker value={n} className="w-8 justify-center font-display text-xl" />
                        <motion.button whileTap={tap} transition={tapTransition} aria-label="Add one" onClick={() => set(p.id, 1)} className="p-3 transition-colors duration-150 hover:bg-cream">
                          <Plus className="h-4 w-4" />
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                  </AnimatePresence>
                </div>
              </article>
            )
          })}
        </section>
      </main>
      </div>

      <div className="shrink-0 border-t-2 border-ink bg-shell pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3 sm:px-8 sm:py-4">
          <div className="min-w-0">
            <p className="text-sm whitespace-nowrap text-ink-soft">
              {eggs > 0 ? <>{eggs} eggs<span className="hidden sm:inline"> · choose pickup next</span></> : 'Nothing added yet'}
            </p>
            <p className="font-display text-2xl leading-tight">$<Ticker value={total} /></p>
          </div>
          <motion.button
            whileTap={total === 0 ? undefined : tap}
            transition={tapTransition}
            disabled={total === 0}
            onClick={() => onCheckout?.({ trays: qty.tray ?? 0, dozens: qty.dozen ?? 0 })}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange px-6 py-4 text-lg font-bold whitespace-nowrap text-white shadow-[3px_3px_0_var(--color-ink)] sm:flex-none sm:py-3 sm:text-base transition-colors duration-150 ease-out hover:bg-orange-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-soft disabled:shadow-none"
          >
            <ShoppingBasket className="h-5 w-5" /> Pre-order
          </motion.button>
        </div>
      </div>
    </div>
    </MotionConfig>
  )
}

export const args = {
  trays: 1,
  dozens: 0,
}

export const argTypes = {
  trays: { control: 'number' },
  dozens: { control: 'number' },
}
