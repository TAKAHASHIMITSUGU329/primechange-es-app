import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const surveys = await prisma.survey.findMany({
    include: {
      questions: { orderBy: { sortOrder: 'asc' } },
      _count: { select: { responses: true } },
      createdBy: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(surveys)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = session.user as any
  if (user.role === 'STAFF') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { title, description, targetMonth, questions } = body

  const survey = await prisma.survey.create({
    data: {
      title,
      description: description || '',
      targetMonth,
      status: 'ACTIVE',
      createdById: user.staffId,
      questions: {
        create: questions.map((q: any, i: number) => ({
          questionText: q.questionText,
          questionType: q.questionType || 'RATING_5',
          category: q.category,
          sortOrder: i,
        })),
      },
    },
    include: { questions: true },
  })

  return NextResponse.json(survey, { status: 201 })
}
