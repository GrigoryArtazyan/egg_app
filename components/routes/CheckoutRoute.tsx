'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Checkout from '@/components/screens/Checkout'

export default function CheckoutRoute() {
  const router = useRouter()
  const params = useSearchParams()
  const trays = Number(params.get('trays') ?? 1)
  const dozens = Number(params.get('dozens') ?? 0)
  const [state, setState] = useState<'default' | 'sending' | 'confirmed'>('default')

  return (
    <Checkout
      state={state}
      trays={trays}
      dozens={dozens}
      onBack={() => router.push(`/?trays=${trays}&dozens=${dozens}`)}
      onConfirm={async () => {
        setState('sending')
        // TODO: POST the order to your backend (e.g. /api/orders) here.
        await new Promise((r) => setTimeout(r, 700))
        setState('confirmed')
      }}
      onDone={() => router.push('/')}
      onOrders={() => router.push('/orders/A-1042')}
    />
  )
}
