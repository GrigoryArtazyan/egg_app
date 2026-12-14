'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import OrderHistory from '@/components/screens/OrderHistory'
import { recalledPhone } from '@/lib/customer'
import type { PastOrder } from '@/lib/orders'

function mapOrder(o: {
  order_id: string
  created_at: string
  trays: number
  dozens: number
  pickup_date: string
  pickup_location: string
  status: string
  notes?: string
}): PastOrder {
  const d = new Date(`${o.pickup_date}T12:00:00`)
  const placed = new Date(o.created_at)
  const status =
    o.status === 'cancelled' ? 'cancelled' : o.status === 'picked-up' ? 'picked-up' : 'upcoming'
  return {
    id: o.order_id,
    placed: placed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    trays: o.trays,
    dozens: o.dozens,
    pickupDay: Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { weekday: 'long' }),
    pickupDate: Number.isNaN(d.getTime())
      ? o.pickup_date
      : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    locationId: o.pickup_location,
    status,
    notes: o.notes ?? '',
  }
}

export default function OrderHistoryRoute() {
  const router = useRouter()
  const [orders, setOrders] = useState<PastOrder[] | null>(null)
  const [phone, setPhone] = useState('')

  useEffect(() => {
    const p = recalledPhone()
    setPhone(p)
    if (!p) {
      setOrders([])
      return
    }
    fetch(`/api/orders?phone=${encodeURIComponent(p)}`)
      .then((r) => r.json())
      .then((data) => setOrders((data.orders ?? []).map(mapOrder)))
      .catch(() => setOrders([]))
  }, [])

  return (
    <OrderHistory
      state={orders === null ? 'default' : orders.length === 0 ? 'empty' : 'default'}
      orders={orders ?? undefined}
      lookupPhone={phone}
      onLookup={async (nextPhone) => {
        setPhone(nextPhone)
        const res = await fetch(`/api/orders?phone=${encodeURIComponent(nextPhone)}`)
        const data = await res.json()
        setOrders((data.orders ?? []).map(mapOrder))
      }}
      onBack={() => router.push('/')}
      onShop={() => router.push('/')}
      onOpen={(id) => router.push(`/orders/${id}`)}
    />
  )
}
