import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = session.user as any
  const hotelFilter =
    user.role === 'EXECUTIVE' ? {} : { hotelId: user.hotelId }

  const now = new Date()
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  const [totalStaff, totalHotels, activeSurveys, thanksCardsThisMonth, recentCards, hotels] =
    await Promise.all([
      prisma.staff.count({ where: { ...hotelFilter, employmentStatus: 'ACTIVE' } }),
      prisma.hotel.count(),
      prisma.survey.count({ where: { status: 'ACTIVE' } }),
      prisma.thanksCard.count({
        where: {
          createdAt: { gte: new Date(now.getFullYear(), now.getMonth(), 1) },
          ...(user.role !== 'EXECUTIVE' ? { toStaff: hotelFilter } : {}),
        },
      }),
      prisma.thanksCard.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          fromStaff: { select: { name: true } },
          toStaff: { select: { name: true } },
        },
        ...(user.role !== 'EXECUTIVE'
          ? { where: { OR: [{ fromStaff: hotelFilter }, { toStaff: hotelFilter }] } }
          : {}),
      }),
      prisma.hotel.findMany({
        include: {
          metrics: {
            where: { month: thisMonth },
            take: 1,
          },
        },
        orderBy: { name: 'asc' },
      }),
    ])

  const hotelRanking = hotels.map((h) => ({
    hotelName: h.name,
    esIndex: h.metrics[0]?.esIndex ?? null,
    reviewScore: h.metrics[0]?.reviewScore ?? 0,
    tier: h.tier,
  }))

  const pendingSurveys =
    user.role === 'STAFF'
      ? await prisma.survey.count({
          where: {
            status: 'ACTIVE',
            responses: { none: { staffId: user.staffId } },
          },
        })
      : 0

  return NextResponse.json({
    totalStaff,
    totalHotels,
    avgEsIndex: null,
    activeSurveys,
    thanksCardsThisMonth,
    pendingSurveys,
    recentCards: recentCards.map((c) => ({
      id: c.id,
      fromName: c.fromStaff.name,
      toName: c.toStaff.name,
      message: c.message,
      category: c.category,
      createdAt: c.createdAt.toISOString(),
    })),
    hotelRanking,
  })
}
