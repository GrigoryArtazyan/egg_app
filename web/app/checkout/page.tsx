import { Suspense } from 'react'
import CheckoutRoute from '@/components/routes/CheckoutRoute'

export default function Page() {
  return (
    <Suspense>
      <CheckoutRoute />
    </Suspense>
  )
}
