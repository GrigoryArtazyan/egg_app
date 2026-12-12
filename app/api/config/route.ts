import { NextResponse } from 'next/server'
import { checkoutFromConfig, DEFAULT_CONFIG, getAppConfig } from '@/lib/config'

export async function GET() {
  try {
    const config = await getAppConfig()
    return NextResponse.json(checkoutFromConfig(config))
  } catch (err) {
    console.error('[api/config]', err)
    return NextResponse.json(checkoutFromConfig(DEFAULT_CONFIG))
  }
}
