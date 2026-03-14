import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = session.user as any
  const url = new URL(req.url)
  const hotelId = url.searchParams.get('hotelId')

  const where: any = { employmentStatus: 'ACTIVE' }
  if (user.role === 'MANAGER') {
    where.hotelId = user.hotelId
  } else if (hotelId) {
    where.hotelId = hotelId
  }

  const staff = await prisma.staff.findMany({
    where,
    select: {
      id: true,
      name: true,
      position: true,
      role: true,
      hotel: { select: { name: true, key: true } },
      _count: { select: { receivedCards: true, sentCards: true } },
    },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json(staff)
}
