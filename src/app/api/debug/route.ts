import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { compare } from 'bcryptjs'

export async function GET() {
  try {
    const staff = await prisma.staff.findUnique({
      where: { email: 'admin@primechange.co.jp' },
    })
    if (!staff) {
      return NextResponse.json({
        error: 'User not found',
        dbUrl: (process.env.DATABASE_URL || 'NOT SET').substring(0, 40) + '...',
      })
    }
    const valid = await compare('password123', staff.passwordHash)
    return NextResponse.json({
      found: true,
      name: staff.name,
      role: staff.role,
      passwordValid: valid,
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message })
  }
}
