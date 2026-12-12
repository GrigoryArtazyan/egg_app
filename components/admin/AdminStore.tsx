'use client'

import { createContext, useContext, useState } from 'react'
import { ADMIN_LOCATIONS, OPEN_DATES, type AdminLocation, type OpenDate } from '@/lib/admin'

type Store = {
  dates: OpenDate[]
  setDates: (d: OpenDate[]) => void
  locations: AdminLocation[]
  setLocations: (l: AdminLocation[]) => void
}

const Ctx = createContext<Store | null>(null)

/**
 * Holds pickup dates and locations while the admin moves between pages.
 * TODO: load from and save to your backend so customers see the changes.
 */
export function AdminStore({ children }: { children: React.ReactNode }) {
  const [dates, setDates] = useState(OPEN_DATES)
  const [locations, setLocations] = useState(ADMIN_LOCATIONS)
  return <Ctx.Provider value={{ dates, setDates, locations, setLocations }}>{children}</Ctx.Provider>
}

export function useAdmin() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useAdmin must be used inside <AdminStore>')
  return s
}
