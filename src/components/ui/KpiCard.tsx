interface KpiCardProps {
  title: string
  value: string | number
  subtitle?: string
  trend?: { value: number; label: string }
  icon?: React.ReactNode
  accentColor?: string
}

export default function KpiCard({ title, value, subtitle, trend, icon, accentColor }: KpiCardProps) {
  return (
    <div className="kpi-card group hover:shadow-card transition-shadow duration-300">
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium text-charcoal-light uppercase tracking-wide">{title}</p>
        {icon && (
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${accentColor || 'bg-brand/10 text-brand'}`}>
            {icon}
          </div>
        )}
      </div>
      <p className={`text-3xl font-bold mt-2 ${accentColor ? '' : 'text-charcoal'}`}>{value}</p>
      {subtitle && <p className="text-sm text-charcoal-light mt-1">{subtitle}</p>}
      {trend && (
        <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trend.value >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d={trend.value >= 0 ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"} />
          </svg>
          {trend.value >= 0 ? '+' : ''}{trend.value}% {trend.label}
        </div>
      )}
    </div>
  )
}
