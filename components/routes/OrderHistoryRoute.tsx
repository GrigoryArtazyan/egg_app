'use client'

import { useRouter } from 'next/navigation'
import OrderHistory from '@/components/screens/OrderHistory'

export default function OrderHistoryRoute() {
  const router = useRouter()
  return (
    <OrderHistory
      onBack={() => router.push('/')}
      onShop={() => router.push('/')}
      onOpen={(id) => router.push(`/orders/${id}`)}
    />
  )
}
