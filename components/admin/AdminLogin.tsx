'use client'

import { useState } from 'react'

export function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  return (
    <div className="flex min-h-dvh items-center justify-center bg-cream px-5 font-sans text-ink">
      <form
        className="w-full max-w-sm rounded-2xl border-2 border-ink bg-paper p-6"
        onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true)
          setError('')
          try {
            const res = await fetch('/api/admin/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ password }),
            })
            if (!res.ok) {
              const data = await res.json().catch(() => ({}))
              setError(data.error || 'Login failed')
              return
            }
            onSuccess()
          } catch {
            setError('Login failed')
          } finally {
            setBusy(false)
          }
        }}
      >
        <p className="font-display text-2xl">Abbotsford Farm</p>
        <p className="mt-1 text-sm text-ink-soft">Business admin</p>
        <label className="mt-6 block">
          <span className="mb-1.5 block text-sm font-semibold">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border-2 border-line bg-shell px-4 py-3 outline-none focus:border-ink"
            autoFocus
          />
        </label>
        {error && <p className="mt-3 text-sm font-semibold text-clay">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="mt-5 w-full rounded-xl bg-moss py-3 font-bold text-cream disabled:opacity-70"
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
