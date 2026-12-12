'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Checkout from '@/components/screens/Checkout'
import { rememberCustomer, recalledName, recalledPhone } from '@/lib/customer'
import { PICKUP_LOCATIONS, type PickupLocation } from '@/lib/locations-data'

type CheckoutDate = { id: string; day: string; date: string; locationIds: string[] }

export default function CheckoutRoute() {
  const router = useRouter()
  const params = useSearchParams()
  const trays = Number(params.get('trays') ?? 1)
  const dozens = Number(params.get('dozens') ?? 0)
  const [state, setState] = useState<'default' | 'error' | 'sending' | 'confirmed'>('default')
  const [orderId, setOrderId] = useState<string | null>(null)
  const [dates, setDates] = useState<CheckoutDate[]>([])
  const [locations, setLocations] = useState<PickupLocation[]>(() => [...PICKUP_LOCATIONS])

  useEffect(() => {
    fetch('/api/config')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.dates) && data.dates.length) setDates(data.dates)
        if (Array.isArray(data.locations) && data.locations.length) {
          setLocations(
            data.locations.map((l: PickupLocation) => {
              const base = PICKUP_LOCATIONS.find((p) => p.id === l.id)
              return {
                id: l.id,
                name: l.name,
                area: l.area,
                address: l.address,
                time: l.time,
                spot: l.spot,
                lat: l.lat ?? base?.lat ?? 49.25,
                lng: l.lng ?? base?.lng ?? -123.1,
              }
            }),
          )
        }
      })
      .catch(() => {
        /* keep defaults */
      })
  }, [])

  return (
    <Checkout
      state={state}
      trays={trays}
      dozens={dozens}
      dates={dates}
      locations={locations}
      initialName={recalledName() || 'Priya Sandhu'}
      initialPhone={recalledPhone() || '(604) 555-0142'}
      onBack={() => router.push(`/?trays=${trays}&dozens=${dozens}`)}
      onConfirm={async (payload) => {
        setState('sending')
        try {
          const res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
          const data = await res.json()
          if (!res.ok) {
            setState(data.error?.includes('mobile') || data.error?.includes('phone') ? 'error' : 'default')
            return
          }
          rememberCustomer(payload.phone, payload.name)
          setOrderId(data.order_id)
          setState('confirmed')
        } catch {
          setState('default')
        }
      }}
      onDone={() => router.push('/')}
      onOrders={() => router.push(orderId ? `/orders/${orderId}` : '/orders')}
    />
  )
}
