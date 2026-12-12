'use client'

import { useRouter } from 'next/navigation'
import PickupDates from '@/components/screens/PickupDates'
import { useAdmin } from '@/components/admin/AdminStore'

export default function PickupDatesRoute() {
  const router = useRouter()
  const { dates, setDates, locations } = useAdmin()
  return (
    <PickupDates
      dates={dates}
      locations={locations}
      onChangeDates={setDates}
      onNavigate={(s) => router.push(s === 'dates' ? '/admin' : '/admin/locations')}
    />
  )
}
