'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { THANKS_CATEGORIES } from '@/lib/constants'

interface Card {
  id: string
  message: string
  category: string
  createdAt: string
  fromStaff: { name: string; hotel: { name: string } }
  toStaff: { name: string; hotel: { name: string } }
}

interface RankingItem {
  staffName: string
  hotelName: string
  count: number
}

const CATEGORY_COLORS: Record<string, string> = {
  TEAMWORK: 'bg-blue-50 text-blue-700',
  QUALITY: 'bg-emerald-50 text-emerald-700',
  INITIATIVE: 'bg-purple-50 text-purple-700',
  KINDNESS: 'bg-pink-50 text-pink-700',
  OTHER: 'bg-gray-100 text-gray-600',
}

export default function ThanksCardPage() {
  const [cards, setCards] = useState<Card[]>([])
  const [ranking, setRanking] = useState<RankingItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/thanks-cards')
      .then((res) => res.json())
      .then((data) => {
        setCards(data.cards || [])
        setRanking(data.ranking || [])
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const medals = ['bg-yellow-400 text-yellow-900', 'bg-gray-300 text-gray-700', 'bg-amber-600 text-white']

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-charcoal">サンクスカード</h1>
          <p className="text-sm text-charcoal-light mt-1">感謝の気持ちを伝えましょう</p>
        </div>
        <Link href="/thanks-card/send" className="btn-primary">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          カードを送る
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <h2 className="section-title">最近のカード</h2>
          {loading ? (
            <div className="flex justify-center py-12">
              <svg className="animate-spin h-8 w-8 text-brand" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
          ) : cards.length === 0 ? (
            <div className="card p-12 text-center">
              <svg className="w-16 h-16 text-gray-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <p className="text-charcoal-light">まだカードはありません</p>
              <Link href="/thanks-card/send" className="btn-secondary mt-4 inline-flex">最初のカードを送る</Link>
            </div>
          ) : (
            cards.map((card) => (
              <div key={card.id} className="card p-5">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-7 h-7 rounded-full bg-brand/10 flex items-center justify-center text-brand text-xs font-bold">
                      {card.fromStaff.name.charAt(0)}
                    </div>
                    <span className="font-medium">{card.fromStaff.name}</span>
                    <svg className="w-4 h-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                    <div className="w-7 h-7 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 text-xs font-bold">
                      {card.toStaff.name.charAt(0)}
                    </div>
                    <span className="font-medium">{card.toStaff.name}</span>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                    {new Date(card.createdAt).toLocaleDateString('ja-JP')}
                  </span>
                </div>
                <p className="text-sm text-charcoal leading-relaxed mb-3">{card.message}</p>
                <span className={`badge ${CATEGORY_COLORS[card.category] || CATEGORY_COLORS.OTHER}`}>
                  {THANKS_CATEGORIES[card.category as keyof typeof THANKS_CATEGORIES] || card.category}
                </span>
              </div>
            ))
          )}
        </div>

        <div>
          <h2 className="section-title mb-4">今月のランキング</h2>
          <div className="card p-5">
            {ranking.length === 0 ? (
              <p className="text-sm text-charcoal-light text-center py-4">データなし</p>
            ) : (
              <div className="space-y-3">
                {ranking.map((r, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                        i < 3 ? medals[i] : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{r.staffName}</p>
                      <p className="text-xs text-charcoal-light truncate">{r.hotelName}</p>
                    </div>
                    <span className="text-lg font-bold text-brand">{r.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
