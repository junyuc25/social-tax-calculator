import { NextResponse } from 'next/server'
import { runCalculation } from '@/lib/calculate'

export async function POST() {
  const result = await runCalculation()

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 })
  }

  return NextResponse.json({ success: true, count: result.count })
}
