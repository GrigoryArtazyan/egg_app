'use client'

import React, { useState } from 'react'
import { ArrowLeft, ChevronRight, MapPin } from 'lucide-react'
import { MotionConfig, motion } from 'framer-motion'

import { ORDERS, STATUS_LABEL, orderEggs, orderSummary, orderTotal, type PastOrder } from '@/lib/orders'
import { PICKUP_LOCATIONS } from '@/lib/components/PickupMap'
import { Egg } from '@/lib/eggs'
import { tap, tapTransition } from '@/lib/motion'

type Props = Partial<typeof args> & {
  orders?: PastOrder[]
  lookupPhone?: string
  onLookup?: (phone: string) => void | Promise<void>
  onBack?: () => void
  onOpen?: (orderId: string) => void
  onShop?: () => void
}

export default function OrderHistory(props: Props) {
  const { state, onBack, onOpen, onShop, onLookup, lookupPhone = '' } = { ...args, ...props }
  const orders = props.orders ?? (state === 'empty' ? [] : ORDERS)
  const upcoming = orders.filter((o) => o.status === 'upcoming')
  const past = orders.filter((o) => o.status !== 'upcoming')
  const [phone, setPhone] = useState(lookupPhone)

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh flex-col bg-cream font-sans text-ink">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-xl px-5 pt-5 pb-10 sm:px-8">
            <motion.button
              whileTap={tap}
              transition={tapTransition}
              onClick={onBack}
              className="-ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-2 font-semibold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-shell"
            >
              <ArrowLeft className="h-4 w-4" /> Shop
            </motion.button>

            <h1 className="mt-3 font-display text-[34px] leading-[1.05] sm:text-5xl">Your orders</h1>

            <form
              className="mt-4 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                onLookup?.(phone)
              }}
            >
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Mobile number"
                className="min-w-0 flex-1 rounded-xl border-2 border-line bg-paper px-4 py-3 outline-none focus:border-ink"
              />
              <button type="submit" className="rounded-xl bg-ink px-4 py-3 font-bold text-cream">
                Find
              </button>
            </form>

            {orders.length === 0 ? (
              <div className="mt-16 flex flex-col items-center text-center">
                <Egg className="h-14" />
                <p className="mt-4 text-lg font-bold">No orders yet</p>
                <p className="mt-1 max-w-xs text-ink-soft">
                  Reserve a tray or a dozen and it will show up here with its pickup details.
                </p>
                <motion.button
                  whileTap={tap}
                  transition={tapTransition}
                  onClick={onShop}
                  className="mt-6 rounded-xl bg-orange px-6 py-3 font-bold whitespace-nowrap text-white transition-colors duration-150 ease-out hover:bg-orange-dark"
                >
                  Order eggs
                </motion.button>
              </div>
            ) : (
              <>
                {upcoming.map((o) => {
                  const loc = PICKUP_LOCATIONS.find((l) => l.id === o.locationId) ?? PICKUP_LOCATIONS[0]
                  return (
                    <motion.button
                      key={o.id}
                      whileTap={{ scale: 0.98 }}
                      transition={tapTransition}
                      onClick={() => onOpen?.(o.id)}
                      className="mt-6 block w-full rounded-2xl border-2 border-ink bg-paper p-5 text-left shadow-[4px_4px_0_var(--color-ink)] transition-colors duration-150 ease-out hover:bg-shell"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="rounded-full bg-yolk px-2.5 py-0.5 text-xs font-bold">Next pickup</span>
                        <span className="text-sm text-ink-soft">#{o.id}</span>
                      </div>
                      <p className="mt-3 font-display text-3xl leading-none">
                        {o.pickupDay}, {o.pickupDate}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold">
                        <MapPin className="h-4 w-4 text-orange" /> {loc.name} · {loc.time}
                      </p>
                      <div className="mt-4 flex items-end justify-between gap-4 border-t border-line pt-3">
                        <span className="text-ink-soft">
                          {orderSummary(o)} · {orderEggs(o)} eggs
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold whitespace-nowrap">
                          ${orderTotal(o)} <ChevronRight className="h-4 w-4" />
                        </span>
                      </div>
                    </motion.button>
                  )
                })}

                {past.length > 0 && (
                  <section className="mt-10">
                    <h2 className="text-lg font-bold">Past orders</h2>
                    <ul className="mt-2 divide-y divide-line border-y border-line">
                      {past.map((o) => (
                        <li key={o.id}>
                          <button
                            onClick={() => onOpen?.(o.id)}
                            className="flex w-full items-center gap-4 py-4 text-left transition-colors duration-150 ease-out hover:bg-shell"
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block font-bold">{o.pickupDate}</span>
                              <span className="block truncate text-sm text-ink-soft">
                                {orderSummary(o)} · {orderEggs(o)} eggs
                              </span>
                            </span>
                            <span className="text-right">
                              <span className={`block font-semibold ${o.status === 'cancelled' ? 'text-ink-soft line-through' : ''}`}>
                                ${orderTotal(o)}
                              </span>
                              <span className={`block text-sm ${o.status === 'cancelled' ? 'text-clay' : 'text-leaf'}`}>
                                {STATUS_LABEL[o.status]}
                              </span>
                            </span>
                            <ChevronRight className="h-4 w-4 shrink-0 text-ink-soft" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}

export const args = {
  state: 'default',
}

export const argTypes = {
  state: { control: 'radio', options: ['default', 'empty'] },
}
