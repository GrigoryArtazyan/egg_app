import { Suspense } from 'react'
import OrderRoute from '@/components/routes/OrderRoute'

export default function Page() {
  return (
    <Suspense>
      <OrderRoute />
    </Suspense>
  )
}
