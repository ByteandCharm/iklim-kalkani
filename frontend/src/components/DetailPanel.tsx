import {
  calculateRiskScore, riskLevel, riskColor, monthlySeries, generateSuggestions,
  tempAtHour, DATA_NOTICE, type Neighborhood, type Suggestion,
} from '../lib/data'
import { weatherLabel, formatRelTime, type LiveWeather } from '../lib/weather'
import { DonutGauge, HBar, MonthlyChart } from './Charts'

interface Props {
  n: Neighborhood
  live: LiveWeather | null
  liveLoading: boolean
  liveError: string | null
  hour: number
  isFav: boolean
  onToggleFav: () => void
  onClose: () => void
  onOpenPlan: (s: Suggestion) => void
  onOpenSimulator: () => void
  onDownloadReport: () => void
  onAddCompare: () => void
  inCompare: boolean
}

function weatherIcon(code: number, isDay: number): string {
  if (code === 0) return isDay ? '☀️' : '🌙'
  if (code <= 2) return '⛅'
  if (code === 3) return '☁️'
  if (code === 45 || code === 48) return '🌫️'
  if (code >= 71 && code <= 77) return '🌨️'
  if (code >= 51) return '🌧️'
  return '🌤️'
}

export default function DetailPanel(p: Props) {
  const { n } = p
  const score = calculateRiskScore(n)
  const level = riskLevel(score)
  const color = riskColor(score)
  const monthly = monthlySeries(n)
  const suggestions = generateSuggestions(n, score)
  const simTemp = tempAtHour(n, p.hour)

  return (
    <aside className="slide-in absolute z-30 right-0 top-0 h-full w-full sm:w-[440px] max-w-[100vw] flex flex-col bg-white/95 dark:bg-[#071f17]/95 backdrop-blur-xl border-l border-emerald-900/10 dark:border-white/10 shadow-2xl overflow-y-auto scroll-thin">
      <div className="sticky top-0 z-10 bg-white/90 dark:bg-[#071f17]/90 backdrop-blur px-5 pt-4 pb-3 border-b border-black/5 dark:border-white/10">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-black tracking-tight text-[#0b3d2e] dark:text-white truncate">{n.name}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              📍 Dünya / Türkiye / İstanbul / <span className="text-emerald-600 dark:text-emerald-300 font-semibold">{n.districtName}</span>
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {Math.abs(n.lat).toFixed(2)}°K / {n.lng.toFixed(2)}°D · Rakım {n.elevation} m · Europe/Istanbul (UTC+3)
            </p>
          </div>
          <button
            onClick={p.onToggleFav}
            title={p.isFav ? 'Favorilerden çıkar' : 'Haritaya kaydet (favori)'}
            className={`shrink-0 w-10 h-10 rounded-full grid place-items-center text-lg transition hover:scale-105 ${p.isFav ? 'bg-amber-400 text-white' : 'bg-black/5 dark:bg-white/10 text-slate-500 dark:text-slate-300'}`}
          >★</button>
          <button
            onClick={p.onClose}
            title="Paneli kapat"
            className="shrink-0 w-10 h-10 rounded-full grid place-items-center bg-[#0b3d2e] text-white hover:bg-emerald-700 transition"
          >✕</button>
        </div>
        <div className="flex gap-1.5 mt-3 flex-wrap">
          <button onClick={p.onOpenSimulator} className="px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition">🌱 Simülatörde Dene</button>
          <button onClick={p.onAddCompare} className="px-3 py-1.5 rounded-full text-xs font-bold bg-black/5 dark:bg-white/10 hover:bg-emerald-600 hover:text-white text-slate-700 dark:text-slate-100 transition">
            {p.inCompare ? '✓ Karşılaştırmada' : '+ Karşılaştırmaya Ekle'}
          </button>
          <button onClick={p.onDownloadReport} className="px-3 py-1.5 rounded-full text-xs font-bold bg-black/5 dark:bg-white/10 hover:bg-emerald-600 hover:text-white text-slate-700 dark:text-slate-100 transition">⬇ Rapor İndir</button>
        </div>
      </div>

      <div className="px-5 py-4 space-y-5">
        {/* Risk özeti */}
        <section className="flex items-center gap-4">
          <DonutGauge score={score} />
          <div className="flex-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold text-white" style={{ background: color }}>
              {level === 'yüksek' ? '🔴 Yüksek Risk' : level === 'orta' ? '🟠 Orta Risk' : '🟢 Düşük Risk'}
            </span>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-snug">
              {n.name} mahallesi, {n.districtName} — 0–100 ölçeğinde <b>{score}</b> puan.
              Sel riski ({n.floodRisk}), ısı adası ({n.heatIsland}°C) ve yeşil alan oranı (%{n.greenRatio}) birlikte değerlendirilmiştir.
            </p>
            <p className="text-[10px] text-amber-600 dark:text-amber-300 mt-1 font-semibold">⚠ Bu puan simülasyona dayalıdır; resmi risk haritası değildir.</p>
          </div>
        </section>

        {/* Canlı hava */}
        <section className="rounded-2xl border border-emerald-600/20 bg-emerald-50/70 dark:bg-white/5 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-black tracking-widest text-emerald-700 dark:text-emerald-300">MEVCUT HAVA DURUMU — CANLI</h3>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${p.live ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'}`}>
              {p.liveLoading ? 'Çekiliyor…' : p.live ? 'GERÇEK VERİ' : 'SİMÜLASYON'}
            </span>
          </div>
          {p.live ? (
            <>
              <div className="flex items-end gap-3 mt-2">
                <span className="text-4xl">{weatherIcon(p.live.weatherCode, p.live.isDay)}</span>
                <div>
                  <div className="text-4xl font-black text-slate-900 dark:text-white leading-none">{p.live.temperature.toFixed(0)} °C</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{weatherLabel(p.live.weatherCode)} · Hissedilen {p.live.feelsLike.toFixed(0)} °C</div>
                </div>
                <dl className="ml-auto text-right text-xs space-y-0.5 text-slate-600 dark:text-slate-300">
                  <div>Rüzgar <b>{p.live.windSpeed.toFixed(0)} km/s</b></div>
                  <div>Nem <b>%{p.live.humidity}</b></div>
                  <div>Basınç <b>{p.live.pressure.toFixed(0)} hPa</b></div>
                  <div>Yağış <b>{p.live.precipNow} mm</b></div>
                </dl>
              </div>
              <p className="text-[10px] text-slate-400 mt-2">
                Kaynak: {p.live.source} · Ölçüm: {formatRelTime(p.live.time)} · Alınma: {formatRelTime(p.live.fetchedAt)}
              </p>
              {p.live.daily.length > 0 && (
                <div className="grid grid-cols-7 gap-1 mt-3 text-center">
                  {p.live.daily.slice(0, 7).map((d) => (
                    <div key={d.date} className="rounded-lg bg-white/70 dark:bg-black/20 py-1.5 px-0.5">
                      <div className="text-[9px] text-slate-500 dark:text-slate-400 font-bold">
                        {new Date(d.date + 'T12:00:00').toLocaleDateString('tr-TR', { weekday: 'short' })}
                      </div>
                      <div className="text-xs font-bold text-slate-800 dark:text-white">{d.tempMax.toFixed(0)}°</div>
                      <div className="text-[9px] text-sky-600 dark:text-sky-300">💧%{Math.round(d.precipProbMax)}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex items-end gap-3 mt-2">
                <span className="text-4xl">🌡️</span>
                <div>
                  <div className="text-4xl font-black text-slate-900 dark:text-white leading-none">{simTemp.toFixed(1)} °C</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Saat {String(p.hour).padStart(2, '0')}:00 simülasyon değeri · Yıllık ort. {n.temperature} °C</div>
                </div>
              </div>
              <p className="text-[10px] text-amber-600 dark:text-amber-300 mt-2">
                {p.liveError ? `Canlı veri alınamadı (${p.liveError}). ` : ''}Yukarıdaki değerler zaman kaydırıcısına göre üretilmiş simülasyondur, gerçek ölçüm değildir.
              </p>
            </>
          )}
        </section>

        {/* Ölçütler */}
        <section>
          <h3 className="text-[11px] font-black tracking-widest text-slate-500 dark:text-slate-400 mb-2">RİSK ÖLÇÜTLERİ (SİMÜLASYON)</h3>
          <div className="space-y-2">
            <HBar label="Sel riski" value={n.floodRisk} max={100} color="#2563eb" suffix="/100" />
            <HBar label="Isı adası" value={n.heatIsland} max={6} color="#f97316" suffix="°C" />
            <HBar label="Yeşil alan" value={n.greenRatio} max={40} color="#10b981" suffix="%" />
            <HBar label="Bina yaşı (ort.)" value={n.buildingAgeAvg} max={80} color="#8b5cf6" suffix=" yıl" />
            <HBar label="Nüfus yoğunluğu" value={Math.round(n.populationDensity / 100)} max={200} color="#64748b" suffix="k/m²→" />
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3 text-center">
            {[
              ['Yıllık yağış', `${n.rainfall} mm`],
              ['Nüfus yoğunluğu', `${n.populationDensity.toLocaleString('tr-TR')}/km²`],
              ['Rakım', `${n.elevation} m`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-black/[0.04] dark:bg-white/5 py-2 px-1">
                <div className="text-[9px] uppercase tracking-wide text-slate-400">{k}</div>
                <div className="text-sm font-bold text-slate-800 dark:text-white">{v}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Aylık grafik */}
        <section>
          <h3 className="text-[11px] font-black tracking-widest text-slate-500 dark:text-slate-400 mb-1">12 AYLIK İKLİM GRAFİĞİ</h3>
          <MonthlyChart data={monthly} />
        </section>

        {/* AI önerileri */}
        <section>
          <h3 className="text-[11px] font-black tracking-widest text-slate-500 dark:text-slate-400 mb-2">🤖 YAPAY ZEKÂ DESTEKLİ ÇÖZÜM ÖNERİLERİ</h3>
          <div className="space-y-2.5">
            {suggestions.map((s) => (
              <article key={s.type} className="rounded-2xl border border-black/5 dark:border-white/10 bg-black/[0.03] dark:bg-white/5 p-3.5 hover:border-emerald-500/50 transition">
                <div className="flex items-start gap-2.5">
                  <span className="text-2xl">{s.icon}</span>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-tight">{s.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{s.description}</p>
                    <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full text-white ${s.priority === 'kritik' ? 'bg-red-600' : s.priority === 'yüksek' ? 'bg-orange-500' : s.priority === 'orta' ? 'bg-amber-500' : 'bg-emerald-600'}`}>
                        Öncelik: {s.priority.toUpperCase()}
                      </span>
                      <button
                        onClick={() => p.onOpenPlan(s)}
                        className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-[#0b3d2e] hover:bg-emerald-700 text-white transition"
                      >
                        Örnek Planı Gör →
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 p-3">
          <p className="text-[11px] leading-relaxed text-amber-800 dark:text-amber-200"><b>Veri şeffaflığı:</b> {DATA_NOTICE}</p>
        </footer>
      </div>
    </aside>
  )
}
