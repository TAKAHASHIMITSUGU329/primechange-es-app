'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { POSITION_LABELS } from '@/lib/constants'

interface StaffItem {
  id: string
  name: string
  position: string
  role: string
  hotel: { name: string; key: string }
  _count: { receivedCards: number; sentCards: number }
}

export default function StaffListPage() {
  const [staff, setStaff] = useState<StaffItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/staff').then((res) => res.json()).then(setStaff).finally(() => setLoading(false))
  }, [])

  const filtered = staff.filter(
    (s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.hotel.name.includes(search)
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-charcoal">スタッフ管理</h1>
        <p className="text-sm text-charcoal-light mt-1">{staff.length}名のスタッフ</p>
      </div>

      <div className="relative max-w-md">
        <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          className="input-field pl-10"
          placeholder="名前またはホテル名で検索"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <svg className="animate-spin h-8 w-8 text-brand" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-secondary text-charcoal-light text-xs uppercase tracking-wide border-b border-border">
                <th className="px-5 py-3 text-left font-medium">名前</th>
                <th className="px-5 py-3 text-left font-medium hidden md:table-cell">ホテル</th>
                <th className="px-5 py-3 text-left font-medium hidden md:table-cell">ポジション</th>
                <th className="px-5 py-3 text-center font-medium">カード</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-surface-secondary/50 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center text-brand text-xs font-bold flex-shrink-0">
                        {s.name.charAt(0)}
                      </div>
                      <div>
                        <Link href={`/staff/${s.id}`} className="font-medium text-charcoal hover:text-brand transition-colors">
                          {s.name}
                        </Link>
                        <p className="text-xs text-charcoal-light md:hidden">{s.hotel.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 hidden md:table-cell text-charcoal-light">{s.hotel.name}</td>
                  <td className="px-5 py-3.5 hidden md:table-cell">
                    <span className={`badge ${s.role === 'MANAGER' ? 'bg-brand-50 text-brand' : 'bg-gray-100 text-gray-600'}`}>
                      {POSITION_LABELS[s.position as keyof typeof POSITION_LABELS] || s.position}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span className="text-sm font-medium text-charcoal">{s._count.receivedCards}</span>
                    <span className="text-xs text-charcoal-light ml-0.5">受信</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
