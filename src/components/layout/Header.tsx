'use client'

import { useSession, signOut } from 'next-auth/react'
import { ROLE_LABELS } from '@/lib/constants'

export default function Header() {
  const { data: session } = useSession()
  const user = session?.user as any

  return (
    <header className="bg-white border-b border-border px-6 py-3 flex items-center justify-between sticky top-0 z-40">
      <div className="md:hidden">
        <span className="text-lg font-bold text-brand">PRIME CHANGE</span>
        <span className="text-[10px] text-charcoal-light ml-2">ES</span>
      </div>
      <div className="hidden md:block" />
      {user && (
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium text-charcoal">{user.name}</p>
            <p className="text-xs text-charcoal-light">
              {user.hotelName} / {ROLE_LABELS[user.role as keyof typeof ROLE_LABELS] || user.role}
            </p>
          </div>
          <div className="w-9 h-9 rounded-full bg-brand/10 flex items-center justify-center text-brand font-bold text-sm">
            {user.name?.charAt(0)}
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="text-xs text-charcoal-light hover:text-brand border border-border rounded-lg px-3 py-1.5 transition-colors"
          >
            ログアウト
          </button>
        </div>
      )}
    </header>
  )
}
