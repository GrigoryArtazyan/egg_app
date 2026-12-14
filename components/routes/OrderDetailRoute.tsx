'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import OrderDetail from '@/components/screens/OrderDetail'
import type { PastOrder } from '@/lib/orders'

export default function OrderDetailRoute({ orderId }: { orderId: string }) {
  const router = useRouter()
  const [order, setOrder] = useState<PastOrder | null>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    fetch(`/api/orders/${orderId}`)
      .then(async (r) => {
        if (!r.ok) {
          setMissing(true)
          return
        }
        const data = await r.json()
        const o = data.order
        const d = new Date(`${o.pickup_date}T12:00:00`)
        const placed = new Date(o.created_at)
        setOrder({
          id: o.order_id,
          placed: placed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          trays: o.trays,
          dozens: o.dozens,
          pickupDay: Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { weekday: 'long' }),
          pickupDate: Number.isNaN(d.getTime())
            ? o.pickup_date
            : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          locationId: o.pickup_location,
          status: o.status === 'cancelled' ? 'cancelled' : o.status === 'picked-up' ? 'picked-up' : 'upcoming',
          notes: typeof o.notes === 'string' ? o.notes : '',
        })
      })
      .catch(() => setMissing(true))
  }, [orderId])

  if (missing) {
    return (
      <div className="mx-auto max-w-xl px-5 py-10">
        <p>Order not found.</p>
        <button type="button" className="mt-4 underline" onClick={() => router.push('/orders')}>
          Back to orders
        </button>
      </div>
    )
  }

  if (!order) {
    return <div className="flex min-h-dvh items-center justify-center bg-cream text-ink-soft">Loading…</div>
  }

  return (
    <OrderDetail
      orderId={order.id}
      order={order}
      onBack={() => router.push('/orders')}
      onReorder={(o) => router.push(`/?trays=${o.trays}&dozens=${o.dozens}`)}
      onCancel={async () => {
        await fetch(`/api/orders/${order.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'cancelled' }),
        })
      }}
    />
  )
}
