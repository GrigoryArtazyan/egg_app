'use client'

import React from 'react'
import { CalendarDays, MapPin } from 'lucide-react'

type Section = 'dates' | 'locations'

/**
 * Phone: a slim top bar with the farm name, content scrolling between it and a
 * bottom tab bar within thumb reach. Desktop (lg): a left sidebar.
 */
export function AdminShell({
  current,
  onNavigate,
  footer,
  children,
}: {
  current: Section
  onNavigate?: (s: Section) => void
  /** Pinned above the tab bar on phones, e.g. a save bar. */
  footer?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen flex-col bg-cream font-sans text-ink lg:flex-row">
      {/* Phone top bar */}
      <header className="flex shrink-0 items-baseline justify-between gap-3 border-b border-line bg-shell px-4 py-3 lg:hidden">
        <p className="truncate font-display text-base leading-tight tracking-wide">Abbotsford Farm</p>
        <p className="shrink-0 text-xs text-ink-soft">Business admin</p>
      </header>

      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-line bg-shell lg:block">
        <div className="px-6 pt-7 pb-8">
          <p className="font-display text-lg leading-tight tracking-wide">Abbotsford Farm</p>
          <p className="text-sm text-ink-soft">Business admin</p>
        </div>
        <nav className="flex flex-col gap-1 px-3">
          {NAV.map((n) => {
            const on = n.id === current
            const Icon = n.icon
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => onNavigate?.(n.id)}
                aria-current={on ? 'page' : undefined}
                className={`inline-flex items-center gap-2.5 rounded-lg px-3 py-2 text-left font-semibold whitespace-nowrap transition-colors duration-150 ease-out ${
                  on ? 'bg-ink text-cream' : 'text-ink-soft hover:bg-cream hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4" /> {n.label}
              </button>
            )
          })}
        </nav>
      </aside>

      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">{children}</div>

      {footer && <div className="shrink-0 border-t border-line bg-paper px-4 py-3 lg:hidden">{footer}</div>}

      {/* Phone tab bar */}
      <nav className="grid shrink-0 grid-cols-2 border-t border-line bg-shell pb-[env(safe-area-inset-bottom)] lg:hidden">
        {NAV.map((n) => {
          const on = n.id === current
          const Icon = n.icon
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => onNavigate?.(n.id)}
              aria-current={on ? 'page' : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ease-out ${
                on ? 'text-ink' : 'text-ink-soft'
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150 ease-out ${
                  on ? 'bg-ink text-cream' : ''
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              {n.label}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

const NAV: { id: Section; label: string; icon: typeof MapPin }[] = [
  { id: 'dates', label: 'Pickup dates', icon: CalendarDays },
  { id: 'locations', label: 'Locations', icon: MapPin },
]
