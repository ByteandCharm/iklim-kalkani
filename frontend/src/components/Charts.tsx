export function DonutGauge({ score, size = 120 }: { score: number; size?: number }) {
  const r = 46
  const c = 2 * Math.PI * r
  const color = score >= 65 ? '#dc2626' : score >= 35 ? '#ea580c' : '#10b981'
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth="10" fill="none" className="stroke-black/10 dark:stroke-white/15" />
        <circle
          cx={size / 2} cy={size / 2} r={r} strokeWidth="10" fill="none" strokeLinecap="round"
          stroke={color} strokeDasharray={c} strokeDashoffset={c - (score / 100) * c}
          style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black leading-none" style={{ color }}>{score}</span>
        <span className="text-[10px] tracking-widest text-slate-500 dark:text-slate-400">RİSK PUANI</span>
      </div>
    </div>
  )
}

export function MonthlyChart({ data }: { data: { month: string; temperature: number; rainfall: number }[] }) {
  const maxRain = Math.max(...data.map((d) => d.rainfall), 1) * 1.15
  const minT = Math.min(...data.map((d) => d.temperature)) - 2
  const maxT = Math.max(...data.map((d) => d.temperature)) + 2
  const W = 640
  const H = 190
  const pad = 26
  const step = (W - pad * 2) / data.length
  const tempPath = data
    .map((d, i) => {
      const x = pad + step * i + step / 2
      const y = H - 26 - ((d.temperature - minT) / (maxT - minT)) * (H - 52)
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <div>
      <div className="flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-300 mb-1">
        <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Yağış (mm/ay)</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-4 h-0.5 bg-orange-500 inline-block" /> Sıcaklık (°C/ay)</span>
        <span className="ml-auto italic">Simülasyon verisi</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Aylık sıcaklık ve yağış grafiği">
        {data.map((d, i) => {
          const h = (d.rainfall / maxRain) * (H - 52)
          const x = pad + step * i + 5
          return (
            <g key={d.month}>
              <rect x={x} y={H - 26 - h} width={step - 10} height={h} rx={3} className="fill-emerald-500/70 dark:fill-emerald-400/70" />
              <text x={x + (step - 10) / 2} y={H - 10} textAnchor="middle" fontSize="10" className="fill-slate-500 dark:fill-slate-400">{d.month}</text>
            </g>
          )
        })}
        <path d={tempPath} fill="none" stroke="#f97316" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => {
          const x = pad + step * i + step / 2
          const y = H - 26 - ((d.temperature - minT) / (maxT - minT)) * (H - 52)
          return <circle key={'t' + d.month} cx={x} cy={y} r={3.2} fill="#f97316" stroke="#fff" strokeWidth={1.2} />
        })}
      </svg>
    </div>
  )
}

export function HBar({ label, value, max, color, suffix = '' }: { label: string; value: number; max: number; color: string; suffix?: string }) {
  const pct = Math.max(2, Math.min(100, (value / max) * 100))
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-24 shrink-0 text-slate-600 dark:text-slate-300 truncate">{label}</span>
      <div className="flex-1 h-2.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="w-14 text-right font-semibold text-slate-800 dark:text-slate-100">{value}{suffix}</span>
    </div>
  )
}
