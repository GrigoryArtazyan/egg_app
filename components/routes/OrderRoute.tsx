'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import Order from '@/components/screens/Order'

export default function OrderRoute() {
  const router = useRouter()
  const params = useSearchParams()
  const trays = Number(params.get('trays') ?? 1)
  const dozens = Number(params.get('dozens') ?? 0)
  return (
    <Order
      trays={trays}
      dozens={dozens}
      onOrders={() => router.push('/orders')}
      onCheckout={(o) => router.push(`/checkout?trays=${o.trays}&dozens=${o.dozens}`)}
    />
  )
}
