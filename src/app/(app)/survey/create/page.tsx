'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { SURVEY_CATEGORIES } from '@/lib/constants'

// Gallup Q12ベース + 清掃業特化の設問設計
const DEFAULT_QUESTIONS = [
  // エンゲージメント（Gallup Q1, Q2, Q12相当）
  { questionText: '自分の仕事で何を期待されているか、明確に理解している', category: 'エンゲージメント', questionType: 'RATING_5' },
  { questionText: '毎日、自分の強みを活かして仕事ができている', category: 'エンゲージメント', questionType: 'RATING_5' },
  { questionText: '自分の仕事が会社やお客様に貢献していると実感できる', category: 'エンゲージメント', questionType: 'RATING_5' },

  // マネジメント（Gallup Q3, Q4, Q5相当）
  { questionText: '上司や管理者は、自分の良い仕事を認めてくれる', category: 'マネジメント', questionType: 'RATING_5' },
  { questionText: '職場に、自分の成長を応援してくれる人がいる', category: 'マネジメント', questionType: 'RATING_5' },
  { questionText: '自分の意見や提案が、尊重されていると感じる', category: 'マネジメント', questionType: 'RATING_5' },

  // 成長・キャリア（Gallup Q6, Q11, Q12相当）
  { questionText: 'この1年間で、仕事を通じて成長する機会があった', category: '成長・キャリア', questionType: 'RATING_5' },
  { questionText: '研修や学びの機会は十分に提供されている', category: '成長・キャリア', questionType: 'RATING_5' },
  { questionText: '今後のキャリアパス（昇格・スキルアップ）が見えている', category: '成長・キャリア', questionType: 'RATING_5' },

  // 職場環境・安全（清掃業特化）
  { questionText: '業務に必要な備品・設備が十分に揃っている', category: '職場環境・安全', questionType: 'RATING_5' },
  { questionText: '安全に配慮された職場環境で働けている', category: '職場環境・安全', questionType: 'RATING_5' },
  { questionText: '1日の業務量（清掃室数）は適切だと感じる', category: '職場環境・安全', questionType: 'RATING_5' },

  // 報酬・処遇
  { questionText: '仕事の内容に対して、報酬は公正だと感じる', category: '報酬・処遇', questionType: 'RATING_5' },
  { questionText: '休暇が取りやすく、ワークライフバランスが保てている', category: '報酬・処遇', questionType: 'RATING_5' },
  { questionText: '会社の福利厚生や制度に満足している', category: '報酬・処遇', questionType: 'RATING_5' },

  // eNPS（推奨度）
  { questionText: 'この会社を、友人や知人に働く場所として薦めたいと思うか（1=全く思わない〜5=強くそう思う）', category: 'エンゲージメント', questionType: 'RATING_5' },

  // 自由記述
  { questionText: '職場をより良くするために、改善してほしいことや提案があれば自由にお書きください', category: 'エンゲージメント', questionType: 'FREE_TEXT' },
]

export default function CreateSurveyPage() {
  const router = useRouter()
  const now = new Date()
  const [title, setTitle] = useState(`${now.getFullYear()}年${now.getMonth() + 1}月度 ES調査`)
  const [description, setDescription] = useState(
    '月次の従業員エンゲージメント調査です。回答は集計後、組織改善に活用されます。率直なご意見をお聞かせください。'
  )
  const [targetMonth, setTargetMonth] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  )
  const [questions, setQuestions] = useState(DEFAULT_QUESTIONS)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    setSubmitting(true)
    const res = await fetch('/api/surveys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, targetMonth, questions }),
    })
    setSubmitting(false)
    if (res.ok) router.push('/survey')
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-charcoal">アンケート作成</h1>

      <div className="card p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-charcoal mb-1.5">タイトル</label>
          <input className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-charcoal mb-1.5">説明</label>
          <textarea className="input-field h-20 resize-none" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-charcoal mb-1.5">対象月</label>
          <input type="month" className="input-field max-w-xs" value={targetMonth} onChange={(e) => setTargetMonth(e.target.value)} />
        </div>
      </div>

      <div>
        <h2 className="section-title mb-4">設問一覧 ({questions.length}問)</h2>
        <div className="space-y-1">
          {SURVEY_CATEGORIES.map((cat) => {
            const catQuestions = questions.filter((q) => q.category === cat)
            return (
              <div key={cat} className="card p-5 mb-3">
                <h3 className="text-sm font-bold text-brand mb-3 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand" />
                  {cat}
                  <span className="text-xs text-charcoal-light font-normal">({catQuestions.length}問)</span>
                </h3>
                <div className="space-y-2">
                  {catQuestions.map((q, i) => (
                    <div key={i} className="flex items-start gap-3 py-1.5">
                      <span className="text-xs text-charcoal-light mt-0.5 w-4 flex-shrink-0">{i + 1}.</span>
                      <p className="text-sm text-charcoal leading-relaxed flex-1">{q.questionText}</p>
                      <span className="badge bg-surface-secondary text-charcoal-light flex-shrink-0">
                        {q.questionType === 'RATING_5' ? '5段階' : '記述'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="bg-brand-50 rounded-2xl p-5 border border-brand/20">
        <h3 className="text-sm font-bold text-brand mb-2">設問設計について</h3>
        <p className="text-xs text-charcoal-light leading-relaxed">
          本調査はGallup Q12フレームワークをベースに、清掃業界特有の課題（業務量、安全性、備品充足度）を加味して設計されています。
          eNPS（従業員推奨度）設問を含むことで、組織ロイヤルティの定点観測が可能です。
        </p>
      </div>

      <div className="flex gap-3">
        <button onClick={() => router.back()} className="btn-secondary">キャンセル</button>
        <button onClick={handleSubmit} disabled={submitting} className="btn-primary flex-1">
          {submitting ? '作成中...' : 'アンケートを作成して公開'}
        </button>
      </div>
    </div>
  )
}
