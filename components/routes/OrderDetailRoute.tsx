'use client'

import { useRouter } from 'next/navigation'
import OrderDetail from '@/components/screens/OrderDetail'

export default function OrderDetailRoute({ orderId }: { orderId: string }) {
  const router = useRouter()
  return (
    <OrderDetail
      orderId={orderId}
      onBack={() => router.push('/orders')}
      onReorder={(o) => router.push(`/?trays=${o.trays}&dozens=${o.dozens}`)}
    />
  )
}
