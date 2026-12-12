'use client'

import { useRouter } from 'next/navigation'
import Locations from '@/components/screens/Locations'
import { useAdmin } from '@/components/admin/AdminStore'

export default function LocationsRoute() {
  const router = useRouter()
  const { locations, setLocations } = useAdmin()
  return (
    <Locations
      locations={locations}
      onChangeLocations={setLocations}
      onNavigate={(s) => router.push(s === 'dates' ? '/admin' : '/admin/locations')}
    />
  )
}
