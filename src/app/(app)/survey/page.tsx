'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Survey {
  id: string
  title: string
  targetMonth: string
  status: string
  _count: { responses: number }
  createdBy: { name: string }
  questions: Array<{ id: string }>
}

export default function SurveyListPage() {
  const { data: session } = useSession()
  const user = session?.user as any
  const [surveys, setSurveys] = useState<Survey[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/surveys')
      .then((res) => res.json())
      .then(setSurveys)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-charcoal">ESアンケート</h1>
          <p className="text-sm text-charcoal-light mt-1">従業員満足度アンケートの一覧</p>
        </div>
        {user?.role !== 'STAFF' && (
          <Link href="/survey/create" className="btn-primary">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            新規作成
          </Link>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <svg className="animate-spin h-8 w-8 text-brand" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      ) : surveys.length === 0 ? (
        <div className="card p-12 text-center">
          <svg className="w-16 h-16 text-gray-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-charcoal-light">アンケートはまだありません</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {surveys.map((s) => (
            <Link key={s.id} href={`/survey/${s.id}`} className="card p-5 hover:shadow-card transition-shadow duration-300 group">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg text-charcoal group-hover:text-brand transition-colors">{s.title}</h3>
                  <p className="text-sm text-charcoal-light mt-1">
                    対象月: {s.targetMonth} / 質問数: {s.questions.length}問
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={
                      s.status === 'ACTIVE' ? 'badge-excellent' :
                      s.status === 'CLOSED' ? 'badge bg-gray-100 text-gray-500' :
                      'badge-fair'
                    }
                  >
                    {s.status === 'ACTIVE' ? '実施中' : s.status === 'CLOSED' ? '終了' : '下書き'}
                  </span>
                  <p className="text-sm text-charcoal-light mt-2">{s._count.responses}件回答</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
