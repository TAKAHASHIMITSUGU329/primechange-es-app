'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { SURVEY_CATEGORIES, ES_INDEX_THRESHOLDS } from '@/lib/constants'

interface Question {
  id: string
  questionText: string
  questionType: string
  category: string
  sortOrder: number
}

interface SurveyDetail {
  id: string
  title: string
  description: string
  targetMonth: string
  status: string
  questions: Question[]
  responses: Array<{
    staffId: string
    answers: Array<{ questionId: string; ratingValue: number | null; textValue: string | null }>
  }>
  _count: { responses: number }
}

export default function SurveyDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const user = session?.user as any
  const [survey, setSurvey] = useState<SurveyDetail | null>(null)
  const [answers, setAnswers] = useState<Record<string, { ratingValue?: number; textValue?: string }>>({})
  const [submitting, setSubmitting] = useState(false)
  const [hasResponded, setHasResponded] = useState(false)

  useEffect(() => {
    fetch(`/api/surveys/${params.id}`)
      .then((res) => res.json())
      .then((data) => {
        setSurvey(data)
        if (data.responses?.some((r: any) => r.staffId === user?.staffId)) {
          setHasResponded(true)
        }
      })
  }, [params.id, user?.staffId])

  const handleSubmit = async () => {
    if (!survey) return
    setSubmitting(true)
    const answerList = survey.questions.map((q) => ({
      questionId: q.id,
      ratingValue: answers[q.id]?.ratingValue ?? null,
      textValue: answers[q.id]?.textValue ?? null,
    }))
    const res = await fetch(`/api/surveys/${survey.id}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: answerList, isAnonymous: false }),
    })
    setSubmitting(false)
    if (res.ok) setHasResponded(true)
  }

  if (!survey) {
    return (
      <div className="flex justify-center py-20">
        <svg className="animate-spin h-8 w-8 text-brand" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    )
  }

  // Results view
  if (hasResponded || user?.role !== 'STAFF') {
    const categoryScores: Record<string, { sum: number; count: number }> = {}
    survey.responses.forEach((r) => {
      r.answers.forEach((a) => {
        if (a.ratingValue != null) {
          const q = survey.questions.find((q) => q.id === a.questionId)
          if (q) {
            if (!categoryScores[q.category]) categoryScores[q.category] = { sum: 0, count: 0 }
            categoryScores[q.category].sum += a.ratingValue
            categoryScores[q.category].count += 1
          }
        }
      })
    })

    const getThreshold = (score100: number) => {
      if (score100 >= 80) return ES_INDEX_THRESHOLDS.excellent
      if (score100 >= 65) return ES_INDEX_THRESHOLDS.good
      if (score100 >= 50) return ES_INDEX_THRESHOLDS.fair
      return ES_INDEX_THRESHOLDS.poor
    }

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-charcoal">{survey.title}</h1>
          <p className="text-sm text-charcoal-light mt-1">{survey._count.responses}件回答 / {survey.targetMonth}</p>
        </div>
        {hasResponded && user?.role === 'STAFF' && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
            <svg className="w-5 h-5 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-sm text-emerald-700">回答済みです。ご協力ありがとうございました。</p>
          </div>
        )}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {SURVEY_CATEGORIES.map((cat) => {
            const data = categoryScores[cat]
            const avg = data ? data.sum / data.count : 0
            const score100 = avg * 20
            const threshold = getThreshold(score100)
            return (
              <div key={cat} className="kpi-card text-center">
                <p className="text-xs font-medium text-charcoal-light mb-2">{cat}</p>
                <p className="text-3xl font-bold" style={{ color: data ? threshold.color : '#ccc' }}>
                  {data ? avg.toFixed(1) : '--'}
                </p>
                <p className="text-xs text-charcoal-light mt-1">/ 5.0</p>
                {data && (
                  <span className="inline-block mt-2 text-[10px] font-medium px-2 py-0.5 rounded-pill"
                    style={{ backgroundColor: threshold.color + '15', color: threshold.color }}>
                    {threshold.label}
                  </span>
                )}
              </div>
            )
          })}
        </div>
        <button onClick={() => router.push('/survey')} className="btn-secondary">一覧に戻る</button>
      </div>
    )
  }

  // Answer form
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-charcoal">{survey.title}</h1>
        {survey.description && <p className="text-sm text-charcoal-light mt-1">{survey.description}</p>}
      </div>

      <div className="bg-brand-50 rounded-2xl p-4 border border-brand/20 text-xs text-charcoal-light leading-relaxed">
        各設問について、1（全くそう思わない）〜 5（強くそう思う）でお答えください。
        回答は集計されて組織改善に活用されます。
      </div>

      <div className="space-y-4">
        {survey.questions.map((q, i) => (
          <div key={q.id} className="card p-5">
            <p className="badge badge-brand mb-2">{q.category}</p>
            <p className="font-medium text-charcoal mb-4 leading-relaxed">
              Q{i + 1}. {q.questionText}
            </p>
            {q.questionType === 'RATING_5' ? (
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((v) => (
                  <button
                    key={v}
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: { ...prev[q.id], ratingValue: v } }))}
                    className={`flex-1 py-3 rounded-xl text-lg font-bold transition-all duration-200 ${
                      answers[q.id]?.ratingValue === v
                        ? 'bg-brand text-white shadow-sm scale-105'
                        : 'bg-surface-secondary text-charcoal-light hover:bg-surface-tertiary'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            ) : (
              <textarea
                className="input-field h-24 resize-none"
                placeholder="自由に記入してください"
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [q.id]: { ...prev[q.id], textValue: e.target.value } }))
                }
              />
            )}
          </div>
        ))}
      </div>

      <button onClick={handleSubmit} disabled={submitting} className="btn-primary w-full py-3 text-base">
        {submitting ? '送信中...' : '回答を送信'}
      </button>
    </div>
  )
}
