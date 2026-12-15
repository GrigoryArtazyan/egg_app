'use client'

import React, { useState } from 'react'
import { Check, ChevronLeft, ChevronRight, MapPin, Plus, Trash2 } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'

import { AdminShell } from '@/lib/components/AdminShell'
import { ADMIN_LOCATIONS, type AdminLocation } from '@/lib/admin'
import { EASE, tap, tapTransition } from '@/lib/motion'

type Props = Partial<typeof args> & {
  locations?: AdminLocation[]
  onChangeLocations?: (locations: AdminLocation[]) => void
  onNavigate?: (s: 'dates' | 'locations') => void
}

export default function Locations(props: Props) {
  const { selected: initialSelected, state, onChangeLocations, onNavigate } = { ...args, ...props }
  const [locations, setLocationsState] = useState<AdminLocation[]>(props.locations ?? ADMIN_LOCATIONS)
  const [selectedId, setSelectedId] = useState(initialSelected)
  const current = locations.find((l) => l.id === selectedId) ?? locations[0]
  const [draft, setDraft] = useState<AdminLocation | undefined>(current)
  const [saved, setSaved] = useState(state === 'saved')
  // Phones show the list, then one location full-width; desktop shows both side by side.
  const [detail, setDetail] = useState(state === 'saved')

  const setLocations = (next: AdminLocation[]) => {
    setLocationsState(next)
    onChangeLocations?.(next)
  }

  const open = (l: AdminLocation) => {
    setSelectedId(l.id)
    setDraft(l)
    setSaved(false)
    setDetail(true)
  }

  const dirty = !!draft && !!current && JSON.stringify(draft) !== JSON.stringify(current)
  const incomplete = !!draft && (!draft.name.trim() || !draft.address.trim())

  const save = () => {
    if (!draft || incomplete) return
    setLocations(locations.map((l) => (l.id === draft.id ? draft : l)))
    setSaved(true)
    setTimeout(() => setSaved(false), 1800)
  }

  const add = () => {
    const fresh: AdminLocation = {
      id: `new-${Date.now()}`,
      name: 'New pickup spot',
      area: '',
      address: '',
      time: '12:00 PM',
      spot: '',
      active: false,
    }
    setLocations([...locations, fresh])
    open(fresh)
  }

  const remove = () => {
    if (!current) return
    const next = locations.filter((l) => l.id !== current.id)
    setLocations(next)
    if (next[0]) {
      open(next[0])
    } else setDraft(undefined)
    setDetail(false)
  }

  const set = (patch: Partial<AdminLocation>) => {
    if (!draft) return
    setDraft({ ...draft, ...patch })
    setSaved(false)
  }

  const saveActions = (
    <div className="flex items-center justify-end gap-3">
      <AnimatePresence>
        {saved && (
          <motion.span
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: EASE }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-moss"
          >
            <Check className="h-4 w-4" /> Saved
          </motion.span>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        whileTap={tap}
        transition={tapTransition}
        onClick={save}
        disabled={!dirty || incomplete}
        className="min-h-11 rounded-xl bg-moss px-5 py-2.5 font-bold whitespace-nowrap text-cream transition-colors duration-150 ease-out hover:bg-moss-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-soft"
      >
        Save changes
      </motion.button>
    </div>
  )

  return (
    <MotionConfig reducedMotion="user">
      <AdminShell current="locations" onNavigate={onNavigate} footer={detail && draft ? saveActions : undefined}>
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-8 sm:py-6 lg:py-10">
          {detail && (
            <button
              type="button"
              onClick={() => setDetail(false)}
              className="-ml-2 mb-3 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-ink-soft lg:hidden"
            >
              <ChevronLeft className="h-5 w-5" /> All locations
            </button>
          )}
          <div className={`flex-wrap items-end justify-between gap-4 ${detail ? 'hidden lg:flex' : 'flex'}`}>
            <div className="min-w-0">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Locations</h1>
              <p className="mt-1 max-w-xl text-ink-soft">
                Where customers collect their eggs. Changes show at checkout as soon as you save.
              </p>
            </div>
            <motion.button
              type="button"
              whileTap={tap}
              transition={tapTransition}
              onClick={add}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-ink bg-paper px-4 py-2 font-semibold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-shell"
            >
              <Plus className="h-4 w-4" /> Add location
            </motion.button>
          </div>

          <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-8">
            {/* List */}
            <ul className={`content-start gap-1.5 ${detail ? 'hidden lg:grid' : 'grid'}`}>
              {locations.map((l) => {
                const on = l.id === current?.id
                return (
                  <li key={l.id}>
                    <button
                      type="button"
                      onClick={() => open(l)}
                      aria-current={on ? 'true' : undefined}
                      className={`flex w-full items-start gap-3 rounded-xl px-3 py-3.5 text-left transition-colors duration-150 ease-out max-lg:border max-lg:border-line max-lg:bg-paper ${
                        on ? 'lg:bg-ink lg:text-cream' : 'lg:hover:bg-shell'
                      }`}
                    >
                      <MapPin className={`mt-0.5 h-5 w-5 shrink-0 text-moss ${on ? 'lg:text-yolk' : ''}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{l.name || 'Untitled'}</span>
                        <span className={`block truncate text-sm text-ink-soft ${on ? 'lg:text-cream/75' : ''}`}>
                          {l.address || 'No address yet'}
                        </span>
                      </span>
                      {!l.active && (
                        <span className={`shrink-0 rounded-md bg-yolk-soft px-2 py-0.5 text-xs font-semibold text-ink ${on ? 'lg:bg-cream/15 lg:text-cream' : ''}`}>
                          Hidden
                        </span>
                      )}
                      <ChevronRight className="mt-0.5 h-5 w-5 shrink-0 text-ink-soft lg:hidden" />
                    </button>
                  </li>
                )
              })}
            </ul>

            {/* Editor */}
            {draft ? (
              <section key={draft.id} className={`min-w-0 rounded-2xl border border-line bg-paper p-4 sm:p-7 ${detail ? '' : 'hidden lg:block'}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="min-w-0 truncate text-2xl font-bold">{draft.name || 'Untitled'}</h2>
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold whitespace-nowrap">
                    {draft.active ? 'Shown to customers' : 'Hidden from customers'}
                    <Switch on={draft.active} onClick={() => set({ active: !draft.active })} />
                  </label>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <Field label="Name">
                    <input value={draft.name} onChange={(e) => set({ name: e.target.value })} className={INPUT} />
                  </Field>
                  <Field label="City">
                    <input value={draft.area} onChange={(e) => set({ area: e.target.value })} placeholder="e.g. Burnaby" className={INPUT} />
                  </Field>
                  <Field label="Pickup address" wide>
                    <input value={draft.address} onChange={(e) => set({ address: e.target.value })} placeholder="Street, city, province" className={INPUT} />
                  </Field>
                  <Field label="Pickup time">
                    <select value={draft.time} onChange={(e) => set({ time: e.target.value })} className={INPUT}>
                      {TIMES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="How to find us" hint="Shown under the map at checkout" wide>
                    <textarea
                      value={draft.spot}
                      onChange={(e) => set({ spot: e.target.value })}
                      rows={3}
                      placeholder="e.g. Egg cooler by the main entrance"
                      className={`${INPUT} resize-none`}
                    />
                  </Field>
                </div>

                {incomplete && (
                  <p role="alert" className="mt-5 rounded-lg bg-yolk-soft px-3 py-2 text-sm font-semibold">
                    Add a name and address before saving.
                  </p>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                  <button
                    type="button"
                    onClick={remove}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold whitespace-nowrap text-clay transition-colors duration-150 ease-out hover:bg-shell"
                  >
                    <Trash2 className="h-4 w-4" /> Remove location
                  </button>
                  <div className="hidden lg:block">{saveActions}</div>
                </div>
              </section>
            ) : (
              <p className="rounded-2xl border border-line bg-paper p-6 text-ink-soft">
                No pickup locations. Add one so customers can order.
              </p>
            )}
          </div>
        </div>
      </AdminShell>
    </MotionConfig>
  )
}

export const args = {
  selected: 'metrotown',
  state: 'default',
}

export const argTypes = {
  selected: { control: 'select', options: ['metrotown', 'dude-chilling', 'valley-drive'] },
  state: { control: 'radio', options: ['default', 'saved'] },
}

const INPUT =
  'w-full rounded-lg border border-line bg-shell px-3 py-2.5 text-base text-ink outline-none transition-colors duration-150 ease-out placeholder:text-ink-soft/70 focus:border-ink focus:bg-paper'

const TIMES = [
  '7:00 AM',
  '8:00 AM',
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
  '6:00 PM',
  '~6–7 PM',
  '7:00 PM',
  '~7–8 PM',
  '8:00 PM',
  '~8–9 PM',
]

function Field({ label, hint, wide, children }: { label: string; hint?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`block min-w-0 ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="text-sm font-semibold">{label}</span>
        {hint && <span className="text-xs text-ink-soft">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

function Switch({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-150 ease-out ${on ? 'bg-moss' : 'bg-line'}`}
    >
      <motion.span
        animate={{ x: on ? 22 : 2 }}
        transition={{ duration: 0.18, ease: EASE }}
        className="absolute top-0.5 left-0 h-6 w-6 rounded-full bg-paper shadow"
      />
    </button>
  )
}
