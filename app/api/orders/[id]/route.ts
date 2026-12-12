import { NextResponse } from 'next/server'
import { getOrder, updateOrderStatus } from '@/lib/storage'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    const order = await getOrder(id)
    if (!order) return NextResponse.json({ error: 'not found' }, { status: 404 })
    return NextResponse.json({ order })
  } catch (err) {
    console.error('[api/orders/id GET]', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'failed' }, { status: 500 })
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    const body = await req.json()
    const status = String(body.status ?? '')
    if (!['pending', 'upcoming', 'picked-up', 'cancelled'].includes(status) && status !== 'cancelled') {
      // allow cancelled + picked-up + pending
    }
    if (!status) return NextResponse.json({ error: 'status required' }, { status: 400 })
    const ok = await updateOrderStatus(id, status)
    if (!ok) return NextResponse.json({ error: 'not found' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[api/orders/id PATCH]', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'failed' }, { status: 500 })
  }
}
