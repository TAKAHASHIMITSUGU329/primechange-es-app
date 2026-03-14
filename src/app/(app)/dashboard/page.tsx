'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import KpiCard from '@/components/ui/KpiCard'

interface DashboardData {
  totalStaff: number
  totalHotels: number
  avgEsIndex: number | null
  activeSurveys: number
  thanksCardsThisMonth: number
  pendingSurveys: number
  recentCards: Array<{
    id: string
    fromName: string
    toName: string
    message: string
    category: string
    createdAt: string
  }>
  hotelRanking: Array<{
    hotelName: string
    esIndex: number | null
    reviewScore: number
    tier: string
  }>
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const user = session?.user as any
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/analytics')
      .then((res) => res.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <svg className="animate-spin h-8 w-8 text-brand" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-charcoal">
          {user?.role === 'EXECUTIVE'
            ? 'ポートフォリオ ESダッシュボード'
            : user?.role === 'MANAGER'
            ? `${user.hotelName} ESダッシュボード`
            : 'マイダッシュボード'}
        </h1>
        <p className="text-sm text-charcoal-light mt-1">従業員満足度の概況</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          title="ES指数"
          value={data?.avgEsIndex != null ? data.avgEsIndex.toFixed(1) : '--'}
          subtitle="100点満点"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
        <KpiCard
          title="スタッフ数"
          value={data?.totalStaff || 0}
          subtitle={`${data?.totalHotels || 0}ホテル`}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
          accentColor="bg-blue-50 text-blue-600"
        />
        <KpiCard
          title="サンクスカード"
          value={data?.thanksCardsThisMonth || 0}
          subtitle="今月"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          }
          accentColor="bg-emerald-50 text-emerald-600"
        />
        <KpiCard
          title="アンケート"
          value={data?.activeSurveys || 0}
          subtitle={data?.pendingSurveys ? `未回答 ${data.pendingSurveys}件` : '実施中'}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
          accentColor="bg-amber-50 text-amber-600"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Thanks Cards */}
        <div className="card p-6">
          <h2 className="section-title mb-4">最近のサンクスカード</h2>
          {data?.recentCards && data.recentCards.length > 0 ? (
            <div className="space-y-3">
              {data.recentCards.map((card) => (
                <div key={card.id} className="bg-surface-secondary rounded-xl p-4">
                  <div className="flex justify-between items-start">
                    <p className="text-sm">
                      <span className="font-medium text-brand">{card.fromName}</span>
                      <svg className="w-4 h-4 inline mx-1.5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                      <span className="font-medium text-emerald-600">{card.toName}</span>
                    </p>
                    <span className="text-xs text-gray-400">
                      {new Date(card.createdAt).toLocaleDateString('ja-JP')}
                    </span>
                  </div>
                  <p className="text-sm text-charcoal-light mt-2 leading-relaxed">{card.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <svg className="w-12 h-12 text-gray-200 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <p className="text-sm text-gray-400">まだサンクスカードはありません</p>
            </div>
          )}
        </div>

        {/* Hotel ES Ranking */}
        {(user?.role === 'MANAGER' || user?.role === 'EXECUTIVE') && (
          <div className="card p-6">
            <h2 className="section-title mb-4">ホテル別 ES指数</h2>
            {data?.hotelRanking && data.hotelRanking.length > 0 ? (
              <div className="space-y-1">
                {data.hotelRanking.map((hotel, i) => {
                  const tierClass =
                    hotel.tier === '優秀' ? 'badge-excellent' :
                    hotel.tier === '良好' ? 'badge-good' :
                    hotel.tier === '概ね良好' ? 'badge-fair' : 'badge-poor'
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-surface-secondary transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-400 w-5 text-right font-medium">{i + 1}</span>
                        <span className="text-sm font-medium">{hotel.hotelName}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={tierClass}>{hotel.tier}</span>
                        <span className="text-sm font-bold text-charcoal w-10 text-right">
                          {hotel.reviewScore.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-gray-400">アンケート回答後に表示されます</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
