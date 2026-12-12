'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { ADMIN_LOCATIONS, OPEN_DATES, type AdminLocation, type OpenDate } from '@/lib/admin'
import { AdminLogin } from '@/components/admin/AdminLogin'

type Store = {
  dates: OpenDate[]
  setDates: (d: OpenDate[]) => void
  locations: AdminLocation[]
  setLocations: (l: AdminLocation[]) => void
}

const Ctx = createContext<Store | null>(null)

export function AdminStore({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState<boolean | null>(null)
  const [dates, setDatesState] = useState(OPEN_DATES)
  const [locations, setLocationsState] = useState(ADMIN_LOCATIONS)
  const datesRef = useRef(dates)
  const locationsRef = useRef(locations)
  datesRef.current = dates
  locationsRef.current = locations

  const persist = useCallback(async (nextDates: OpenDate[], nextLocations: AdminLocation[]) => {
    await fetch('/api/admin/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ openDates: nextDates, locations: nextLocations }),
    })
  }, [])

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/config')
    if (res.status === 401 || !res.ok) {
      setAuthed(false)
      return
    }
    const data = await res.json()
    if (Array.isArray(data.openDates)) setDatesState(data.openDates)
    if (Array.isArray(data.locations)) setLocationsState(data.locations)
    setAuthed(true)
  }, [])

  useEffect(() => {
    load().catch(() => setAuthed(false))
  }, [load])

  const setDates = useCallback(
    (next: OpenDate[]) => {
      setDatesState(next)
      void persist(next, locationsRef.current)
    },
    [persist],
  )

  const setLocations = useCallback(
    (next: AdminLocation[]) => {
      setLocationsState(next)
      void persist(datesRef.current, next)
    },
    [persist],
  )

  if (authed === null) {
    return <div className="flex min-h-dvh items-center justify-center bg-cream text-ink-soft">Loading…</div>
  }

  if (!authed) {
    return <AdminLogin onSuccess={() => load()} />
  }

  return <Ctx.Provider value={{ dates, setDates, locations, setLocations }}>{children}</Ctx.Provider>
}

export function useAdmin() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useAdmin must be used inside <AdminStore>')
  return s
}
