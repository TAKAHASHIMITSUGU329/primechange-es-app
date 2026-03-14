'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { THANKS_CATEGORIES } from '@/lib/constants'

interface StaffOption {
  id: string
  name: string
  position: string
  hotel: { name: string }
}

const CATEGORY_ICONS: Record<string, string> = {
  TEAMWORK: '🤝',
  QUALITY: '✨',
  INITIATIVE: '💡',
  KINDNESS: '💛',
  OTHER: '📝',
}

export default function SendCardPage() {
  const router = useRouter()
  const [staff, setStaff] = useState<StaffOption[]>([])
  const [toStaffId, setToStaffId] = useState('')
  const [selectedName, setSelectedName] = useState('')
  const [message, setMessage] = useState('')
  const [category, setCategory] = useState('TEAMWORK')
  const [submitting, setSubmitting] = useState(false)
  const [search, setSearch] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)

  useEffect(() => {
    fetch('/api/staff').then((res) => res.json()).then(setStaff)
  }, [])

  const filtered = search
    ? staff.filter((s) => s.name.includes(search) || s.hotel.name.includes(search))
    : []

  const handleSelect = (s: StaffOption) => {
    setToStaffId(s.id)
    setSelectedName(s.name)
    setSearch('')
    setShowDropdown(false)
  }

  const handleSubmit = async () => {
    if (!toStaffId || !message.trim()) return
    setSubmitting(true)
    const res = await fetch('/api/thanks-cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toStaffId, message, category }),
    })
    setSubmitting(false)
    if (res.ok) router.push('/thanks-card')
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-charcoal">サンクスカードを送る</h1>

      <div className="card p-6 space-y-5">
        {/* Recipient */}
        <div>
          <label className="block text-sm font-medium text-charcoal mb-1.5">送り先</label>
          {selectedName ? (
            <div className="flex items-center gap-2 bg-brand-50 rounded-xl px-4 py-3">
              <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center text-brand text-sm font-bold">
                {selectedName.charAt(0)}
              </div>
              <span className="font-medium text-brand">{selectedName}</span>
              <button onClick={() => { setToStaffId(''); setSelectedName('') }} className="ml-auto text-charcoal-light hover:text-brand">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="relative">
              <input
                className="input-field"
                placeholder="名前またはホテル名で検索"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setShowDropdown(true) }}
                onFocus={() => setShowDropdown(true)}
              />
              {showDropdown && filtered.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white rounded-xl border border-border shadow-card max-h-48 overflow-y-auto">
                  {filtered.slice(0, 10).map((s) => (
                    <button
                      key={s.id}
                      onClick={() => handleSelect(s)}
                      className="w-full text-left px-4 py-2.5 hover:bg-surface-secondary text-sm flex items-center gap-2 transition-colors"
                    >
                      <div className="w-7 h-7 rounded-full bg-brand/10 flex items-center justify-center text-brand text-xs font-bold flex-shrink-0">
                        {s.name.charAt(0)}
                      </div>
                      <span className="font-medium">{s.name}</span>
                      <span className="text-charcoal-light text-xs ml-auto">{s.hotel.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-charcoal mb-1.5">カテゴリ</label>
          <div className="flex flex-wrap gap-2">
            {Object.entries(THANKS_CATEGORIES).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setCategory(key)}
                className={`px-4 py-2 rounded-pill text-sm font-medium transition-all duration-200 ${
                  category === key
                    ? 'bg-brand text-white shadow-sm'
                    : 'bg-surface-secondary text-charcoal-light hover:bg-surface-tertiary'
                }`}
              >
                {CATEGORY_ICONS[key]} {label}
              </button>
            ))}
          </div>
        </div>

        {/* Message */}
        <div>
          <label className="block text-sm font-medium text-charcoal mb-1.5">メッセージ</label>
          <textarea
            className="input-field h-28 resize-none"
            placeholder="感謝の気持ちを書いてください"
            maxLength={280}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <p className="text-xs text-charcoal-light text-right mt-1">{message.length}/280</p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button onClick={() => router.back()} className="btn-secondary flex-1">キャンセル</button>
          <button
            onClick={handleSubmit}
            disabled={submitting || !toStaffId || !message.trim()}
            className="btn-primary flex-1 disabled:opacity-40"
          >
            {submitting ? '送信中...' : 'カードを送る'}
          </button>
        </div>
      </div>
    </div>
  )
}
