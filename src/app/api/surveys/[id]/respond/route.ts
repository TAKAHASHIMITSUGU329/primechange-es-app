import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = session.user as any
  const body = await req.json()
  const { answers, isAnonymous } = body

  const existing = await prisma.surveyResponse.findUnique({
    where: { surveyId_staffId: { surveyId: params.id, staffId: user.staffId } },
  })
  if (existing) {
    return NextResponse.json({ error: '既に回答済みです' }, { status: 400 })
  }

  const response = await prisma.surveyResponse.create({
    data: {
      surveyId: params.id,
      staffId: user.staffId,
      isAnonymous: isAnonymous || false,
      answers: {
        create: answers.map((a: any) => ({
          questionId: a.questionId,
          ratingValue: a.ratingValue ?? null,
          textValue: a.textValue ?? null,
        })),
      },
    },
    include: { answers: true },
  })

  return NextResponse.json(response, { status: 201 })
}
