'use client'

import React, { useState } from 'react'
import { ArrowLeft, MapPin } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'

import { ORDERS, STATUS_LABEL, orderEggs, orderTotal, type PastOrder } from '@/lib/orders'
import { PickupMap, PICKUP_LOCATIONS } from '@/lib/components/PickupMap'
import { PACKS, lineTotal } from '@/lib/eggs'
import { EASE, tap, tapTransition } from '@/lib/motion'

type Props = Partial<typeof args> & {
  order?: PastOrder
  onBack?: () => void
  onReorder?: (order: { trays: number; dozens: number }) => void
  onCancel?: () => void | Promise<void>
}

export default function OrderDetail(props: Props) {
  const { orderId, onBack, onReorder, onCancel } = { ...args, ...props }
  const order = props.order ?? ORDERS.find((o) => o.id === orderId) ?? ORDERS[0]
  const [cancelled, setCancelled] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const status = cancelled ? 'cancelled' : order.status
  const loc = PICKUP_LOCATIONS.find((l) => l.id === order.locationId) ?? PICKUP_LOCATIONS[0]
  const qty: Record<string, number> = { tray: order.trays, dozen: order.dozens }
  const lines = PACKS.filter((p) => qty[p.id] > 0)
  const when = `${order.pickupDay}, ${order.pickupDate} · ${loc.time}`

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
              <ArrowLeft className="h-4 w-4" /> Your orders
            </motion.button>

            <div className="mt-3 flex items-center gap-3">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors duration-200 ease-out ${
                  status === 'upcoming' ? 'bg-yolk text-ink' : status === 'cancelled' ? 'bg-line text-ink' : 'bg-leaf text-white'
                }`}
              >
                {STATUS_LABEL[status]}
              </span>
              <span className="text-sm text-ink-soft">#{order.id} · placed {order.placed}</span>
            </div>
            <h1 className="mt-2 font-display text-[34px] leading-[1.05] sm:text-5xl">
              {order.pickupDay}, {order.pickupDate}
            </h1>

            <section className="mt-6 rounded-2xl border-2 border-ink bg-paper p-4">
              <h2 className="text-sm font-semibold text-ink-soft">Items</h2>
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
              </ul>
              <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3">
                <span className="font-semibold">
                  {status === 'picked-up' ? 'Paid at pickup' : status === 'cancelled' ? 'Not charged' : 'Pay at pickup'}
                </span>
                <span className={`font-display text-2xl ${status === 'cancelled' ? 'text-ink-soft line-through' : ''}`}>
                  ${orderTotal(order)}
                </span>
              </div>
              <p className="mt-1 text-sm text-ink-soft">{orderEggs(order)} eggs in total</p>
              {order.notes?.trim() ? (
                <div className="mt-3 rounded-xl bg-shell px-3 py-2.5">
                  <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Special requests</p>
                  <p className="mt-1 text-sm whitespace-pre-wrap">{order.notes.trim()}</p>
                </div>
              ) : null}
            </section>

            <section className="mt-8">
              <h2 className="mb-3 text-lg font-bold">Pickup</h2>
              {status === 'upcoming' ? (
                <PickupMap location={loc} when={when} />
              ) : (
                <div className="flex items-start gap-3 rounded-2xl border-2 border-line bg-paper p-4">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-orange" />
                  <div>
                    <p className="font-bold">{loc.name}</p>
                    <p className="text-sm text-ink-soft">{loc.address}</p>
                    <p className="mt-1 text-sm font-semibold">{when}</p>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>

        <div className="shrink-0 border-t-2 border-ink bg-shell">
          <div className="mx-auto max-w-xl px-5 py-4 sm:px-8">
            <AnimatePresence mode="wait" initial={false}>
              {status === 'upcoming' && confirming ? (
                <motion.div
                  key="confirm"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15, ease: EASE }}
                >
                  <p className="font-semibold">Cancel this order? Your eggs go to the next person on the list.</p>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <motion.button
                      whileTap={tap}
                      transition={tapTransition}
                      onClick={() => setConfirming(false)}
                      className="rounded-xl border-2 border-ink py-3 font-bold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-cream"
                    >
                      Keep it
                    </motion.button>
                    <motion.button
                      whileTap={tap}
                      transition={tapTransition}
                      onClick={async () => {
                        await onCancel?.()
                        setCancelled(true)
                        setConfirming(false)
                      }}
                      className="rounded-xl bg-ink py-3 font-bold whitespace-nowrap text-cream transition-colors duration-150 ease-out hover:bg-ink/90"
                    >
                      Yes, cancel
                    </motion.button>
                  </div>
                </motion.div>
              ) : status === 'upcoming' ? (
                <motion.button
                  key="cancel"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15, ease: EASE }}
                  whileTap={tap}
                  onClick={() => setConfirming(true)}
                  className="w-full rounded-xl border-2 border-ink py-3 font-bold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-cream"
                >
                  Cancel order
                </motion.button>
              ) : (
                <motion.button
                  key="reorder"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15, ease: EASE }}
                  whileTap={tap}
                  onClick={() => onReorder?.({ trays: order.trays, dozens: order.dozens })}
                  className="w-full rounded-xl bg-orange py-3 font-bold whitespace-nowrap text-white transition-colors duration-150 ease-out hover:bg-orange-dark"
                >
                  Order again · ${orderTotal(order)}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}

export const args = {
  orderId: 'A-1042',
}

export const argTypes = {
  orderId: { control: 'select', options: ['A-1042', 'A-0987', 'A-0931', 'A-0874'] },
}
