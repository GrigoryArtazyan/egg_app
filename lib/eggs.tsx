'use client'

import React from 'react'

export type Pack = {
  id: 'tray' | 'dozen'
  name: string
  count: number
  price: number
}

export const PACKS: Pack[] = [
  { id: 'tray', name: 'Tray', count: 30, price: 22 },
  { id: 'dozen', name: 'Dozen', count: 12, price: 10 },
]

export const PICKUP_DAYS = [
  { id: 'wed', day: 'Wed', date: 'Jun 12', left: 9 },
  { id: 'sat', day: 'Sat', date: 'Jun 15', left: 24 },
  { id: 'sun', day: 'Sun', date: 'Jun 16', left: 0 },
]

export const perEgg = (p: Pack, price = p.price) => `${Math.round((price / p.count) * 100)}¢`

/** Trays drop to $20 each when you order 2 or more. */
export const TRAY_DEAL = { min: 2, price: 20 }

/** The price of one pack when n of them are ordered. */
export const unitPrice = (p: Pack, n: number) =>
  p.id === 'tray' && n >= TRAY_DEAL.min ? TRAY_DEAL.price : p.price

export const lineTotal = (p: Pack, n: number) => unitPrice(p, n) * n

/** A single egg drawn in SVG, so it scales crisply at any size. */
export function Egg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 50" className={className} aria-hidden>
      <defs>
        <radialGradient id="eggShade" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#e0a374" />
          <stop offset="70%" stopColor="#bf7a4a" />
          <stop offset="100%" stopColor="#9a5c33" />
        </radialGradient>
      </defs>
      <path
        d="M20 2C9 2 2 20 2 31c0 10 8 17 18 17s18-7 18-17C38 20 31 2 20 2z"
        fill="url(#eggShade)"
      />
    </svg>
  )
}

/** Rows of eggs that show the pack size at a glance. */
export function EggGrid({ count, className = '' }: { count: number; className?: string }) {
  const cols = count === 30 ? 6 : 6
  return (
    <div
      className={`grid gap-1 ${className}`}
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      aria-label={`${count} eggs`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <Egg key={i} className="w-full" />
      ))}
    </div>
  )
}
