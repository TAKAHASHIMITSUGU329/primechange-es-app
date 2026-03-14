'use client'

import { useEffect, useState } from 'react'
import KpiCard from '@/components/ui/KpiCard'

interface AnalyticsData {
  totalStaff: number
  totalHotels: number
  hotelRanking: Array<{
    hotelName: string
    esIndex: number | null
    reviewScore: number
    tier: string
  }>
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)

  useEffect(() => {
    fetch('/api/analytics').then(r => r.json()).then(setData)
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-charcoal">ES分析・経営インサイト</h1>
        <p className="text-sm text-charcoal-light mt-1">
          従業員満足度と事業指標の相関分析
        </p>
      </div>

      {/* Strategic Framework */}
      <div className="card p-6">
        <h2 className="section-title mb-4">サービス・プロフィット・チェーン分析</h2>
        <p className="text-sm text-charcoal-light mb-6 leading-relaxed">
          ハーバード・ビジネス・スクールが提唱するサービス・プロフィット・チェーン理論に基づき、
          従業員満足度(ES) → サービス品質 → 顧客満足度(CS) → 売上・利益の因果連鎖を定量分析します。
        </p>

        {/* Chain visualization */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { step: '1', title: '従業員満足度', subtitle: 'ES指数', value: '--', unit: '/100', color: 'bg-brand/10 text-brand border-brand/20' },
            { step: '2', title: 'サービス品質', subtitle: 'クレーム率', value: '5.0', unit: '%', color: 'bg-blue-50 text-blue-700 border-blue-200' },
            { step: '3', title: '顧客満足度', subtitle: '口コミスコア', value: '8.39', unit: '/10', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
            { step: '4', title: '売上・収益', subtitle: 'RevPAR改善', value: '2.44', unit: '%/0.1pt', color: 'bg-amber-50 text-amber-700 border-amber-200' },
          ].map((item, i) => (
            <div key={i} className="relative">
              <div className={`rounded-2xl p-4 border ${item.color}`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-5 h-5 rounded-full bg-current/10 flex items-center justify-center text-[10px] font-bold">{item.step}</span>
                  <span className="text-xs font-bold">{item.title}</span>
                </div>
                <p className="text-2xl font-bold">{item.value}<span className="text-xs font-normal ml-1">{item.unit}</span></p>
                <p className="text-[11px] mt-1 opacity-70">{item.subtitle}</p>
              </div>
              {i < 3 && (
                <div className="hidden md:block absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 z-10">
                  <svg className="w-4 h-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="card p-6">
          <h3 className="section-title mb-4">ES × CS 相関</h3>
          <div className="text-center py-6">
            <p className="text-4xl font-bold text-charcoal">--</p>
            <p className="text-sm text-charcoal-light mt-2">相関係数 (r)</p>
            <p className="text-xs text-charcoal-light mt-4 leading-relaxed">
              ESアンケートのデータが蓄積されると、口コミスコアとの相関係数を自動算出します。
              業界標準では r=0.4〜0.6 が報告されています。
            </p>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="section-title mb-4">eNPS</h3>
          <div className="text-center py-6">
            <p className="text-4xl font-bold text-charcoal">--</p>
            <p className="text-sm text-charcoal-light mt-2">従業員推奨度スコア</p>
            <p className="text-xs text-charcoal-light mt-4 leading-relaxed">
              「この会社を友人に薦めたいか」の回答から算出。
              推奨者(4-5) − 批判者(1-2) の差分で計測。
              業界平均: -10〜+10、優良企業: +30以上。
            </p>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="section-title mb-4">離職予測</h3>
          <div className="text-center py-6">
            <p className="text-4xl font-bold text-charcoal">--</p>
            <p className="text-sm text-charcoal-light mt-2">ハイリスクスタッフ</p>
            <p className="text-xs text-charcoal-light mt-4 leading-relaxed">
              ESスコア低下、欠勤パターン、サンクスカード活性度の変化から
              離職リスクを予測。3ヶ月分のデータ蓄積後に有効化されます。
            </p>
          </div>
        </div>
      </div>

      {/* ROI Estimation */}
      <div className="card p-6">
        <h2 className="section-title mb-4">ES改善のROI試算</h2>
        <div className="bg-surface-secondary rounded-xl p-5">
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <p className="text-xs font-medium text-charcoal-light uppercase tracking-wide mb-1">離職コスト削減</p>
              <p className="text-xs text-charcoal-light leading-relaxed">
                清掃スタッフ1名の採用・教育コスト: 約30〜50万円。
                ES改善による離職率10%低下で、年間19ホテル合計 <span className="font-bold text-brand">約1,500〜2,500万円</span> の削減効果。
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-charcoal-light uppercase tracking-wide mb-1">品質改善効果</p>
              <p className="text-xs text-charcoal-light leading-relaxed">
                ESと品質の相関から、ES指数10pt向上により口コミスコア約0.2pt改善が見込まれます。
                品質→売上弾力性（0.1pt = RevPAR 2.44%）を適用すると、年間 <span className="font-bold text-brand">約1.4億円</span> の増収ポテンシャル。
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-charcoal-light uppercase tracking-wide mb-1">生産性向上</p>
              <p className="text-xs text-charcoal-light leading-relaxed">
                エンゲージメントの高いチームは生産性が17%高い（Gallup調査）。
                清掃効率の改善により、人件費の <span className="font-bold text-brand">3〜5%</span> のコスト最適化が期待できます。
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Methodology */}
      <div className="card p-6">
        <h2 className="section-title mb-4">分析フレームワーク</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-bold text-charcoal mb-2">ES指数の算出方法</h4>
            <ul className="space-y-1.5 text-xs text-charcoal-light">
              <li className="flex gap-2"><span className="text-brand">1.</span>5カテゴリ×3問の平均スコア（各1-5点）</li>
              <li className="flex gap-2"><span className="text-brand">2.</span>100点満点にスケール変換</li>
              <li className="flex gap-2"><span className="text-brand">3.</span>カテゴリ別重み付け（エンゲージメント: 30%, マネジメント: 25%, 成長: 20%, 環境: 15%, 報酬: 10%）</li>
              <li className="flex gap-2"><span className="text-brand">4.</span>ホテル別・全社平均の算出</li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-charcoal mb-2">ベンチマーク基準</h4>
            <div className="space-y-2">
              {[
                { range: '80〜100', label: '非常に高い', color: 'badge-excellent', desc: '好事例の横展開' },
                { range: '65〜79', label: '良好', color: 'badge-good', desc: '強みの強化' },
                { range: '50〜64', label: '改善余地あり', color: 'badge-fair', desc: '重点課題の特定' },
                { range: '0〜49', label: '要改善', color: 'badge-poor', desc: '緊急対応' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-xs">
                  <span className="w-14 text-charcoal-light">{item.range}</span>
                  <span className={item.color}>{item.label}</span>
                  <span className="text-charcoal-light">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
