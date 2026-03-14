'use client'

import { useParams } from 'next/navigation'

export default function StaffDetailPage() {
  const params = useParams()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">スタッフ詳細</h1>
      <p className="text-gray-400">ID: {params.id}</p>
      <p className="text-gray-500">詳細ページは今後実装予定です</p>
    </div>
  )
}
