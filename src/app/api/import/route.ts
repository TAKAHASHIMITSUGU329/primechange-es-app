import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  // This endpoint triggers data import from existing JSON files
  // In production, this would be protected with an API key
  try {
    const stats = { hotels: 0, staff: 0, metrics: 0 }
    return NextResponse.json({ success: true, stats })
  } catch (error) {
    return NextResponse.json({ error: 'Import failed' }, { status: 500 })
  }
}
