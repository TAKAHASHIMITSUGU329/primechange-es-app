// ─── ES調査カテゴリ（Gallup Q12 + 清掃業特化） ───
export const SURVEY_CATEGORIES = [
  'エンゲージメント',    // 仕事への没頭・やりがい
  'マネジメント',       // 上司・組織からの支援
  '成長・キャリア',     // スキルアップ・将来展望
  '職場環境・安全',     // 物理的環境・安全性
  '報酬・処遇',        // 給与・福利厚生・公正性
] as const

// ─── サンクスカード（バリュー・ドリブン） ───
export const THANKS_CATEGORIES = {
  QUALITY: '品質へのこだわり',
  TEAMWORK: 'チームワーク',
  INITIATIVE: '自発的行動',
  HOSPITALITY: 'ホスピタリティ',
  GROWTH: '成長・挑戦',
} as const

// ─── ポジション ───
export const POSITION_LABELS = {
  MAID: 'メイド',
  CHECKER: 'チェッカー',
  MANAGER: 'マネージャー',
  SUPERVISOR: 'スーパーバイザー',
} as const

// ─── 権限ロール ───
export const ROLE_LABELS = {
  STAFF: 'スタッフ',
  MANAGER: '管理者',
  EXECUTIVE: '経営層',
} as const

// ─── ティアカラー ───
export const TIER_COLORS = {
  '優秀': '#10B981',
  '良好': '#3B82F6',
  '概ね良好': '#F59E0B',
  '要改善': '#EF4444',
} as const

// ─── ES指数の解釈基準 ───
export const ES_INDEX_THRESHOLDS = {
  excellent: { min: 80, label: '非常に高い', color: '#10B981', action: '好事例の横展開・維持施策' },
  good: { min: 65, label: '良好', color: '#3B82F6', action: '強みの強化と弱点の特定' },
  fair: { min: 50, label: '改善余地あり', color: '#F59E0B', action: '重点課題の特定と改善計画策定' },
  poor: { min: 0, label: '要改善', color: '#EF4444', action: '緊急対応・マネジメント介入' },
} as const

// ─── 離職リスク要因（Phase 2用） ───
export const TURNOVER_RISK_FACTORS = {
  absencePattern: { weight: 0.25, label: '欠勤パターン' },
  esSurveyDecline: { weight: 0.30, label: 'ES回答スコア低下' },
  thanksCardFrequency: { weight: 0.15, label: 'サンクスカード活性度' },
  tenureRisk: { weight: 0.15, label: '勤続リスク期間' },
  claimInvolvement: { weight: 0.15, label: 'クレーム関与度' },
} as const
