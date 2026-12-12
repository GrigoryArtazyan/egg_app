import { NextResponse } from 'next/server'
import { isAdminSession } from '@/lib/admin-auth'
import { getAppConfig, saveAppConfig, type AppConfig } from '@/lib/config'

export async function GET() {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  try {
    const config = await getAppConfig()
    return NextResponse.json(config)
  } catch (err) {
    console.error('[api/admin/config GET]', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'failed' }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  try {
    const body = (await req.json()) as AppConfig
    const saved = await saveAppConfig(body)
    return NextResponse.json(saved)
  } catch (err) {
    console.error('[api/admin/config PUT]', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'failed' }, { status: 500 })
  }
}
