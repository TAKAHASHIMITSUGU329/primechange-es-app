import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = session.user as any
  const url = new URL(req.url)
  const type = url.searchParams.get('type') || 'all' // received, sent, all
  const limit = parseInt(url.searchParams.get('limit') || '20')

  const where =
    type === 'received'
      ? { toStaffId: user.staffId }
      : type === 'sent'
      ? { fromStaffId: user.staffId }
      : { OR: [{ fromStaffId: user.staffId }, { toStaffId: user.staffId }] }

  const cards = await prisma.thanksCard.findMany({
    where,
    take: limit,
    orderBy: { createdAt: 'desc' },
    include: {
      fromStaff: { select: { name: true, hotel: { select: { name: true } } } },
      toStaff: { select: { name: true, hotel: { select: { name: true } } } },
    },
  })

  // Ranking
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const ranking = await prisma.thanksCard.groupBy({
    by: ['toStaffId'],
    where: { createdAt: { gte: monthStart } },
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 10,
  })

  const rankingStaff = await prisma.staff.findMany({
    where: { id: { in: ranking.map((r) => r.toStaffId) } },
    select: { id: true, name: true, hotel: { select: { name: true } } },
  })

  const rankingData = ranking.map((r) => {
    const staff = rankingStaff.find((s) => s.id === r.toStaffId)
    return {
      staffName: staff?.name || '',
      hotelName: staff?.hotel.name || '',
      count: r._count.id,
    }
  })

  return NextResponse.json({ cards, ranking: rankingData })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = session.user as any
  const { toStaffId, message, category } = await req.json()

  if (toStaffId === user.staffId) {
    return NextResponse.json({ error: '自分にカードを送ることはできません' }, { status: 400 })
  }

  const card = await prisma.thanksCard.create({
    data: {
      fromStaffId: user.staffId,
      toStaffId,
      message,
      category: category || 'OTHER',
      points: 1,
    },
    include: {
      fromStaff: { select: { name: true } },
      toStaff: { select: { name: true } },
    },
  })

  return NextResponse.json(card, { status: 201 })
}
