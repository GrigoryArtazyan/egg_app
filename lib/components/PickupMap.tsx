'use client'

import React, { useState } from 'react'
import { Check, Copy, MapPin, Navigation } from 'lucide-react'
import { PICKUP_LOCATIONS, type PickupLocation } from '@/lib/locations-data'

export { PICKUP_LOCATIONS, type PickupLocation }

export function PickupMap({
  when,
  location = PICKUP_LOCATIONS[0],
}: {
  when: string
  location?: PickupLocation
}) {
  const [copied, setCopied] = useState(false)
  const PICKUP = location
  const EMBED = `https://www.openstreetmap.org/export/embed.html?bbox=${PICKUP.lng - 0.006}%2C${PICKUP.lat - 0.0032}%2C${PICKUP.lng + 0.006}%2C${PICKUP.lat + 0.0032}&layer=mapnik&marker=${PICKUP.lat}%2C${PICKUP.lng}`
  const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${PICKUP.name}, ${PICKUP.address}`,
  )}`

  const copy = () => {
    navigator.clipboard?.writeText(`${PICKUP.name}, ${PICKUP.address}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-ink bg-paper">
      <div className="relative h-44 overflow-hidden sm:h-56">
        <iframe
          title={`Map of ${PICKUP.name}`}
          src={EMBED}
          loading="lazy"
          className="block h-[calc(100%+44px)] w-full border-0"
        />
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-0 left-0 bg-shell/90 px-2 py-0.5 text-[11px] whitespace-nowrap text-ink-soft"
        >
          © OpenStreetMap
        </a>
        <a
          href={DIRECTIONS}
          target="_blank"
          rel="noreferrer"
          className="absolute right-3 bottom-3 rounded-lg bg-shell px-3 py-1.5 text-sm font-semibold text-ink shadow-[2px_2px_0_var(--color-ink)] transition-colors duration-150 ease-out hover:bg-yolk-soft"
        >
          Open full map
        </a>
      </div>

      <div className="flex items-start gap-3 border-t-2 border-ink p-4">
        <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-orange" />
        <div className="min-w-0 flex-1">
          <p className="font-bold">{PICKUP.name}</p>
          <p className="text-sm text-ink-soft">{PICKUP.address}</p>
          <p className="mt-1 text-sm font-semibold text-ink">{when}</p>
          <p className="mt-1 text-sm text-ink-soft">{PICKUP.spot}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 border-t border-line">
        <a
          href={DIRECTIONS}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-ink py-3 font-semibold whitespace-nowrap text-cream transition-colors duration-150 ease-out hover:bg-ink/90"
        >
          <Navigation className="h-4 w-4" /> Directions
        </a>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center justify-center gap-2 py-3 font-semibold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-cream"
        >
          {copied ? <Check className="h-4 w-4 text-leaf" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied' : 'Copy address'}
        </button>
      </div>
    </div>
  )
}
