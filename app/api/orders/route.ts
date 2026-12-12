import { NextResponse } from 'next/server'
import { eggCount, orderTotal } from '@/lib/pricing'
import { normalizePhone } from '@/lib/phone'
import { addOrder, ordersForPhone, upsertCustomer } from '@/lib/storage'

export async function GET(req: Request) {
  const phone = new URL(req.url).searchParams.get('phone')
  if (!phone) return NextResponse.json({ error: 'phone required' }, { status: 400 })
  const normalized = normalizePhone(phone)
  if (!normalized) return NextResponse.json({ error: 'invalid phone' }, { status: 400 })
  try {
    const orders = await ordersForPhone(normalized)
    return NextResponse.json({ orders })
  } catch (err) {
    console.error('[api/orders GET]', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'failed' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const name = String(body.name ?? '').trim()
    const phone = normalizePhone(String(body.phone ?? ''))
    const trays = Math.max(0, Math.min(9, Number(body.trays) || 0))
    const dozens = Math.max(0, Math.min(9, Number(body.dozens) || 0))
    const salmon = Math.max(0, Math.min(9, Number(body.salmon) || 0))
    const pickup_date = String(body.pickup_date ?? '')
    const pickup_location = String(body.pickup_location ?? '')

    if (!name) return NextResponse.json({ error: 'name required' }, { status: 400 })
    if (!phone) return NextResponse.json({ error: 'valid mobile required' }, { status: 400 })
    if (!pickup_date) return NextResponse.json({ error: 'pickup_date required' }, { status: 400 })
    if (!pickup_location) return NextResponse.json({ error: 'pickup_location required' }, { status: 400 })
    if (trays + dozens === 0) return NextResponse.json({ error: 'empty order' }, { status: 400 })

    const total_eggs = eggCount(trays, dozens)
    const total_price = orderTotal(trays, dozens, salmon)
    await upsertCustomer(phone, name)
    const order_id = await addOrder({
      phone,
      name,
      trays,
      dozens,
      salmon,
      total_eggs,
      total_price,
      pickup_date,
      pickup_location,
    })
    return NextResponse.json({ order_id, total_eggs, total_price })
  } catch (err) {
    console.error('[api/orders POST]', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'failed' }, { status: 500 })
  }
}
