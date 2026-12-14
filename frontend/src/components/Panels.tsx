import { useMemo, useState } from 'react'
import {
  NEIGHBORHOODS, calculateRiskScore, riskLevel, riskColor, PLAN_DETAILS,
  type Neighborhood, type Suggestion,
} from '../lib/data'
import type { LiveWeather } from '../lib/weather'
import { HBar } from './Charts'

export function DrawerShell({
  title, subtitle, onClose, children,
}: { title: string; subtitle?: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex fade-in">
      <button aria-label="Kapat" onClick={onClose} className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
      <div className="slide-in relative ml-auto w-full sm:w-[560px] max-w-[100vw] h-full bg-white dark:bg-[#08261c] shadow-2xl overflow-y-auto scroll-thin flex flex-col">
        <div className="sticky top-0 z-10 flex items-start gap-3 px-5 py-4 bg-white/95 dark:bg-[#08261c]/95 backdrop-blur border-b border-black/5 dark:border-white/10">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-black text-[#0b3d2e] dark:text-white leading-tight">{title}</h2>
            {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="shrink-0 w-9 h-9 rounded-full grid place-items-center bg-[#0b3d2e] text-white hover:bg-emerald-700 transition">✕</button>
        </div>
        <div className="px-5 py-4 flex-1">{children}</div>
      </div>
    </div>
  )
}

/* ---------------- Erken Uyarı ---------------- */
export function EarlyWarnings({ live, onSelect, hour }: { live: LiveWeather | null; onSelect: (n: Neighborhood) => void; hour: number }) {
  const floodTop = [...NEIGHBORHOODS].sort((a, b) => b.floodRisk - a.floodRisk).slice(0, 5)
  const heatTop = [...NEIGHBORHOODS].sort((a, b) => b.heatIsland - a.heatIsland).slice(0, 5)
  const risky = [...NEIGHBORHOODS].map((n) => ({ n, s: calculateRiskScore(n) })).filter((x) => x.s >= 58).sort((a, b) => b.s - a.s)

  const precipRiskDays = live?.daily.filter((d) => d.precipProbMax >= 50 || d.precipSum >= 10) ?? []
  const hotDays = live?.daily.filter((d) => d.tempMax >= 33) ?? []

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-orange-300 bg-orange-50 dark:bg-orange-500/10 dark:border-orange-500/30 p-4">
        <h3 className="font-black text-orange-800 dark:text-orange-200 flex items-center gap-2">🌡️ Aşırı Sıcaklık Uyarısı</h3>
        {live ? (
          <>
            <p className="text-sm text-orange-900/80 dark:text-orange-100/80 mt-1">
              Önümüzdeki günlerde en yüksek sıcaklık <b>{Math.max(...live.daily.map((d) => d.tempMax)).toFixed(0)} °C</b>
              {hotDays.length > 0 ? ` — ${hotDays.length} gün 33°C üzeri bekleniyor.` : '.'}
            </p>
            <p className="text-[11px] text-orange-700/70 dark:text-orange-200/60 mt-1">
              Kaynak: {live.source} · Alınma: {new Date(live.fetchedAt).toLocaleString('tr-TR')}
            </p>
          </>
        ) : (
          <p className="text-sm text-orange-900/80 dark:text-orange-100/80 mt-1">
            Canlı veri yüklenemedi. Simülasyona göre şehir genelinde yaz döneminde öğle saatlerinde (12:00–16:00) ısı stresi riski yüksektir; yaşlılar ve kronik hastalar dikkatli olmalıdır.
          </p>
        )}
        <div className="mt-3 space-y-1.5">
          <p className="text-[11px] font-black tracking-widest text-orange-700 dark:text-orange-300">EN SICAK ADALAR (SİMÜLASYON) — tıkla, detayı gör</p>
          {heatTop.map((n) => (
            <button key={n.id} onClick={() => onSelect(n)} className="w-full flex items-center gap-2 text-left bg-white/70 dark:bg-black/20 hover:bg-white dark:hover:bg-black/40 rounded-xl px-3 py-2 transition">
              <span className="font-bold text-sm text-slate-800 dark:text-white flex-1 truncate">{n.name} <span className="font-normal text-xs text-slate-400">· {n.districtName}</span></span>
              <span className="text-xs font-black text-orange-600">+{n.heatIsland}°C</span>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-sky-300 bg-sky-50 dark:bg-sky-500/10 dark:border-sky-500/30 p-4">
        <h3 className="font-black text-sky-800 dark:text-sky-200 flex items-center gap-2">🌧️ Yoğun Yağış & Sel Uyarısı</h3>
        {live ? (
          <p className="text-sm text-sky-900/80 dark:text-sky-100/80 mt-1">
            {precipRiskDays.length > 0
              ? `${precipRiskDays.length} gün için yağış ihtimali %50 üzerinde: ${precipRiskDays.map((d) => `${new Date(d.date + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} (%${Math.round(d.precipProbMax)}, ${d.precipSum.toFixed(1)} mm)`.trim()).join(' · ')}.`
              : 'Önümüzdeki 7 günde kuvvetli yağış ihtimali düşük görünüyor.'}
          </p>
        ) : (
          <p className="text-sm text-sky-900/80 dark:text-sky-100/80 mt-1">Canlı veri yok; aşağıdaki mahalleler simülasyonda sel riski en yüksek bölgelerdir. Dere yatakları ve bodrum katlarda tedbir alınmalıdır.</p>
        )}
        <div className="mt-3 space-y-1.5">
          <p className="text-[11px] font-black tracking-widest text-sky-700 dark:text-sky-300">EN RİSKLİ SEL BÖLGELERİ (SİMÜLASYON)</p>
          {floodTop.map((n) => (
            <button key={n.id} onClick={() => onSelect(n)} className="w-full flex items-center gap-2 text-left bg-white/70 dark:bg-black/20 hover:bg-white dark:hover:bg-black/40 rounded-xl px-3 py-2 transition">
              <span className="font-bold text-sm text-slate-800 dark:text-white flex-1 truncate">{n.name} <span className="font-normal text-xs text-slate-400">· {n.districtName}</span></span>
              <span className="text-xs font-black text-sky-600">{n.floodRisk}/100</span>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-red-300 bg-red-50 dark:bg-red-500/10 dark:border-red-500/30 p-4">
        <h3 className="font-black text-red-800 dark:text-red-200">🚨 Genel Risk Seviyesi Yüksek Mahalleler ({risky.length})</h3>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Risk puanı ≥ 58 olanlar (simülasyon). Saat {String(hour).padStart(2, '0')}:00 görünümü aktif.</p>
        <div className="mt-3 space-y-1.5">
          {risky.map(({ n, s }) => (
            <button key={n.id} onClick={() => onSelect(n)} className="w-full flex items-center gap-2 text-left bg-white/70 dark:bg-black/20 hover:bg-white dark:hover:bg-black/40 rounded-xl px-3 py-2 transition">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: riskColor(s) }} />
              <span className="font-bold text-sm text-slate-800 dark:text-white flex-1 truncate">{n.name} <span className="font-normal text-xs text-slate-400">· {n.districtName}</span></span>
              <span className="text-xs font-black" style={{ color: riskColor(s) }}>{s}/100</span>
            </button>
          ))}
          {risky.length === 0 && <p className="text-sm text-slate-500">Yüksek riskli mahalle yok.</p>}
        </div>
      </section>
      <p className="text-[11px] text-slate-400 leading-relaxed">
        ⚠ Uyarılardaki canlı bölüm Open-Meteo verisine dayanır; mahalle sıralaması simülasyondur ve resmi uyarı yerine geçmez. Resmi uyarılar için MGM (mgm.gov.tr) takip ediniz.
      </p>
    </div>
  )
}

/* ---------------- Karşılaştırma ---------------- */
export function ComparePanel({
  ids, onToggle, onSelect,
}: { ids: string[]; onToggle: (id: string) => void; onSelect: (n: Neighborhood) => void }) {
  const selected = ids.map((id) => NEIGHBORHOODS.find((n) => n.id === id)!).filter(Boolean)
  const maxRisk = Math.max(...selected.map((n) => calculateRiskScore(n)), 1)
  return (
    <div className="space-y-5">
      <section>
        <h3 className="text-[11px] font-black tracking-widest text-slate-500 dark:text-slate-400 mb-2">MAHALLE SEÇ ({selected.length}/3)</h3>
        <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto scroll-thin pr-1">
          {NEIGHBORHOODS.map((n) => {
            const on = ids.includes(n.id)
            return (
              <button
                key={n.id}
                onClick={() => onToggle(n.id)}
                className={`px-2.5 py-1.5 rounded-full text-xs font-bold transition ${on ? 'bg-emerald-600 text-white' : 'bg-black/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-emerald-100 dark:hover:bg-emerald-900'}`}
              >
                {on ? '✓ ' : ''}{n.name} · {n.districtName}
              </button>
            )
          })}
        </div>
      </section>

      {selected.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-600/40 p-8 text-center text-slate-500 dark:text-slate-300">
          <div className="text-4xl mb-2">⚖️</div>
          Karşılaştırmak için yukarıdan en fazla 3 mahalle seçin.
        </div>
      ) : (
        <>
          <section className="space-y-2">
            <h3 className="text-[11px] font-black tracking-widest text-slate-500 dark:text-slate-400">RİSK PUANI KARŞILAŞTIRMASI</h3>
            {selected.map((n) => {
              const s = calculateRiskScore(n)
              return (
                <button key={n.id} onClick={() => onSelect(n)} className="w-full text-left">
                  <div className="flex items-center gap-2 text-xs mb-0.5">
                    <span className="font-bold text-slate-800 dark:text-white truncate">{n.name} ({n.districtName})</span>
                    <span className="ml-auto font-black" style={{ color: riskColor(s) }}>{s}/100 · {riskLevel(s)}</span>
                  </div>
                  <div className="h-3 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(s / maxRisk) * 100}%`, background: riskColor(s) }} />
                  </div>
                </button>
              )
            })}
          </section>

          <section className="overflow-x-auto scroll-thin rounded-2xl border border-black/10 dark:border-white/10">
            <table className="w-full text-xs min-w-[520px]">
              <thead>
                <tr className="bg-emerald-700 text-white text-left">
                  <th className="p-2.5 font-bold">Ölçüt</th>
                  {selected.map((n) => <th key={n.id} className="p-2.5 font-bold">{n.name}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/10 text-slate-700 dark:text-slate-200">
                {[
                  ['İlçe', (n: Neighborhood) => n.districtName],
                  ['Risk puanı', (n: Neighborhood) => `${calculateRiskScore(n)}/100 (${riskLevel(calculateRiskScore(n))})`],
                  ['Sel riski', (n: Neighborhood) => `${n.floodRisk}/100`],
                  ['Isı adası', (n: Neighborhood) => `+${n.heatIsland}°C`],
                  ['Yeşil alan', (n: Neighborhood) => `%${n.greenRatio}`],
                  ['Yıllık ort. sıcaklık', (n: Neighborhood) => `${n.temperature} °C`],
                  ['Yıllık yağış', (n: Neighborhood) => `${n.rainfall} mm`],
                  ['Bina yaşı (ort.)', (n: Neighborhood) => `${n.buildingAgeAvg} yıl`],
                  ['Nüfus yoğunluğu', (n: Neighborhood) => `${n.populationDensity.toLocaleString('tr-TR')}/km²`],
                ].map(([label, fn]) => (
                  <tr key={label as string} className="hover:bg-emerald-50 dark:hover:bg-white/5">
                    <td className="p-2.5 font-semibold text-slate-500 dark:text-slate-400">{label as string}</td>
                    {selected.map((n) => <td key={n.id} className="p-2.5 font-bold">{(fn as (n: Neighborhood) => string)(n)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <div className="space-y-3">
            {selected.map((n) => (
              <div key={n.id} className="rounded-2xl bg-black/[0.03] dark:bg-white/5 p-3 space-y-1.5">
                <p className="font-bold text-sm text-slate-800 dark:text-white">{n.name} — ölçütler</p>
                <HBar label="Sel" value={n.floodRisk} max={100} color="#2563eb" suffix="/100" />
                <HBar label="Yeşil" value={n.greenRatio} max={40} color="#10b981" suffix="%" />
                <HBar label="Isı adası" value={n.heatIsland} max={6} color="#f97316" suffix="°C" />
              </div>
            ))}
          </div>
          <p className="text-[11px] text-amber-600 dark:text-amber-300">⚠ Tüm değerler simülasyondur; eğitim amaçlı karşılaştırmadır.</p>
        </>
      )}
    </div>
  )
}

/* ---------------- Simülatör ---------------- */
export function SimulatorPanel({ initial }: { initial?: Neighborhood | null }) {
  const [selId, setSelId] = useState(initial?.id ?? NEIGHBORHOODS[0].id)
  const [trees, setTrees] = useState(500)
  const [greenPct, setGreenPct] = useState(10)
  const [permeable, setPermeable] = useState(20)
  const [rainGardens, setRainGardens] = useState(5)

  const n = NEIGHBORHOODS.find((x) => x.id === selId) ?? NEIGHBORHOODS[0]
  const base = calculateRiskScore(n)

  const sim = useMemo(() => {
    const treeEffect = Math.min(trees * 0.012, 18)
    const greenEffect = greenPct * 0.55
    const permEffect = permeable * 0.18
    const rainEffect = rainGardens * 0.5
    const total = treeEffect + greenEffect + permEffect + rainEffect
    const newScore = Math.max(0, Math.round(base - total))
    const tempDrop = Math.min(0.4 + trees / 2500 + greenPct * 0.04, 3.2)
    const floodDrop = Math.min(8 + permeable * 0.35 + rainGardens * 0.8, 38)
    return { newScore, reduction: base - newScore, tempDrop: Math.round(tempDrop * 10) / 10, floodDrop: Math.round(floodDrop) }
  }, [base, trees, greenPct, permeable, rainGardens])

  const Slider = ({ label, value, set, min, max, step = 1, unit, icon }: any) => (
    <label className="block">
      <span className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
        <span>{icon} {label}</span><span className="text-emerald-600 dark:text-emerald-300">{value}{unit}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => set(+e.target.value)} className="w-full mt-1.5" aria-label={label} />
    </label>
  )

  return (
    <div className="space-y-5">
      <section>
        <label className="text-[11px] font-black tracking-widest text-slate-500 dark:text-slate-400">MAHALLE SEÇ</label>
        <select value={selId} onChange={(e) => setSelId(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-white/10 px-3 py-2.5 text-sm font-bold text-slate-800 dark:text-white">
          {NEIGHBORHOODS.map((x) => (
            <option key={x.id} value={x.id}>{x.name} · {x.districtName} (risk {calculateRiskScore(x)})</option>
          ))}
        </select>
      </section>

      <section className="space-y-4 rounded-2xl bg-black/[0.03] dark:bg-white/5 p-4">
        <h3 className="text-[11px] font-black tracking-widest text-slate-500 dark:text-slate-400">YATIRIM SENARYOSU</h3>
        <Slider label="Dikilecek ağaç sayısı" value={trees} set={setTrees} min={0} max={5000} step={100} unit="" icon="🌳" />
        <Slider label="Ek yeşil alan oranı" value={greenPct} set={setGreenPct} min={0} max={30} unit="%" icon="🌿" />
        <Slider label="Geçirgen kaldırım oranı" value={permeable} set={setPermeable} min={0} max={80} unit="%" icon="🧱" />
        <Slider label="Yağmur bahçesi / hendek" value={rainGardens} set={setRainGardens} min={0} max={30} unit=" adet" icon="🌧️" />
        <button onClick={() => { setTrees(0); setGreenPct(0); setPermeable(0); setRainGardens(0) }}
          className="text-xs font-bold px-3 py-1.5 rounded-full bg-black/5 dark:bg-white/10 text-slate-600 dark:text-slate-200 hover:bg-red-100 transition">
          ↺ Senaryoyu Sıfırla
        </button>
      </section>

      <section className="rounded-2xl border border-emerald-600/30 bg-emerald-50 dark:bg-emerald-500/10 p-4">
        <h3 className="font-black text-emerald-800 dark:text-emerald-200">📈 Tahmini Etki (Simülasyon)</h3>
        <div className="flex items-center gap-4 mt-3">
          <div className="text-center">
            <div className="text-3xl font-black text-slate-500 dark:text-slate-300">{base}</div>
            <div className="text-[10px] tracking-widest text-slate-400">MEVCUT</div>
          </div>
          <div className="text-2xl text-emerald-600">➜</div>
          <div className="text-center">
            <div className="text-3xl font-black" style={{ color: riskColor(sim.newScore) }}>{sim.newScore}</div>
            <div className="text-[10px] tracking-widest text-slate-400">TAHMİNİ</div>
          </div>
          <div className="ml-auto text-right">
            <span className="inline-flex px-3 py-1 rounded-full text-xs font-black text-white" style={{ background: riskColor(sim.newScore) }}>
              {riskLevel(sim.newScore).toUpperCase()} RİSK
            </span>
            <div className="text-xs mt-1 text-emerald-700 dark:text-emerald-300 font-bold">−{sim.reduction} puan iyileşme</div>
          </div>
        </div>
        <div className="h-3.5 rounded-full overflow-hidden flex mt-3 border border-black/10">
          <div className="h-full bg-slate-400 transition-all duration-500" style={{ width: `${base}%` }} />
        </div>
        <div className="h-3.5 rounded-full overflow-hidden flex mt-1.5 border border-black/10">
          <div className="h-full transition-all duration-500" style={{ width: `${sim.newScore}%`, background: riskColor(sim.newScore) }} />
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3 text-center">
          <div className="rounded-xl bg-white/70 dark:bg-black/25 py-2">
            <div className="text-[10px] text-slate-400 font-bold">HAVA SICAKLIĞI</div>
            <div className="font-black text-orange-600">−{sim.tempDrop} °C</div>
          </div>
          <div className="rounded-xl bg-white/70 dark:bg-black/25 py-2">
            <div className="text-[10px] text-slate-400 font-bold">SEL RİSKİ</div>
            <div className="font-black text-sky-600">−{sim.floodDrop} puan</div>
          </div>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
          Bu sonuç kaba bir modeldir: her 100 ağaç ≈ −1,2 puan, her %1 yeşil alan ≈ −0,55 puan, geçirgen yüzey ve yağmur bahçeleri sel riskini azaltır.
          Gerçek etki toprak, eğim ve bakım koşullarına bağlıdır; <b>simülasyon</b> olarak etiketlenmiştir.
        </p>
      </section>
    </div>
  )
}

/* ---------------- Plan Penceresi ---------------- */
function PlanSchematic({ kind }: { kind: 'sewer' | 'urban' | 'green' }) {
  if (kind === 'sewer') {
    return (
      <svg viewBox="0 0 520 190" className="w-full rounded-xl bg-gradient-to-b from-sky-100 to-amber-100 dark:from-sky-900/40 dark:to-amber-900/30" role="img" aria-label="Kanalizasyon kesit şeması">
        <rect x="0" y="118" width="520" height="72" className="fill-amber-800/70" />
        <rect x="0" y="104" width="520" height="16" className="fill-slate-500" />
        <text x="12" y="98" fontSize="11" fontWeight="bold" className="fill-slate-700 dark:fill-white">Yüzey (geçirgen kaldırım + yağmur bahçesi)</text>
        <rect x="60" y="78" width="120" height="26" rx="6" className="fill-emerald-600" />
        <text x="120" y="95" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="bold">Yağmur bahçesi</text>
        <path d="M120 104 L150 132 M120 104 L190 132" stroke="#0284c7" strokeWidth="3" />
        <rect x="210" y="128" width="240" height="34" rx="17" className="fill-slate-700" />
        <rect x="222" y="138" width="216" height="14" rx="7" className="fill-sky-400" />
        <text x="330" y="120" textAnchor="middle" fontSize="11" fontWeight="bold" className="fill-slate-700 dark:fill-white">Ana kolektör Ø1200–1800</text>
        <circle cx="470" cy="145" r="10" className="fill-sky-500" />
        <text x="470" y="149" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="bold">💧</text>
        <text x="12" y="182" fontSize="11" className="fill-white">Sensörlü mazgal + seviye izleme → erken uyarı</text>
      </svg>
    )
  }
  if (kind === 'urban') {
    return (
      <svg viewBox="0 0 520 190" className="w-full rounded-xl bg-gradient-to-b from-slate-100 to-emerald-100 dark:from-slate-800 dark:to-emerald-900/40" role="img" aria-label="Kentsel dönüşüm şeması">
        <rect x="30" y="90" width="70" height="70" className="fill-red-400" />
        <rect x="115" y="70" width="70" height="90" className="fill-red-400" />
        <text x="107" y="82" textAnchor="middle" fontSize="11" fontWeight="bold" className="fill-red-700 dark:fill-red-300">RİSKLİ YAPI</text>
        <path d="M200 118 L260 118" stroke="#64748b" strokeWidth="4" strokeDasharray="6 4" />
        <text x="230" y="108" textAnchor="middle" fontSize="11" fontWeight="bold" className="fill-slate-600 dark:fill-slate-200">DÖNÜŞÜM</text>
        <rect x="275" y="60" width="78" height="100" rx="4" className="fill-emerald-600" />
        <rect x="365" y="82" width="70" height="78" rx="4" className="fill-emerald-500" />
        <rect x="275" y="48" width="78" height="14" rx="6" className="fill-green-800" />
        <rect x="365" y="70" width="70" height="14" rx="6" className="fill-green-800" />
        <text x="355" y="40" textAnchor="middle" fontSize="11" fontWeight="bold" className="fill-emerald-800 dark:fill-emerald-200">YENİ: yeşil çatı + yalıtım + güvenli kot</text>
        <rect x="0" y="160" width="520" height="30" className="fill-emerald-700" />
        <text x="260" y="179" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="bold">Ada bazlı planlama · deprem + iklim standartları birlikte</text>
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 520 190" className="w-full rounded-xl bg-gradient-to-b from-sky-100 to-green-100 dark:from-sky-900/40 dark:to-green-900/30" role="img" aria-label="Ağaçlandırma şeması">
      <circle cx="110" cy="70" r="38" className="fill-emerald-500/80" />
      <circle cx="170" cy="88" r="30" className="fill-green-600/80" />
      <rect x="104" y="100" width="8" height="40" className="fill-amber-800" />
      <rect x="164" y="112" width="7" height="30" className="fill-amber-800" />
      <circle cx="350" cy="62" r="42" className="fill-emerald-600/80" />
      <circle cx="415" cy="85" r="32" className="fill-green-500/80" />
      <rect x="344" y="96" width="9" height="46" className="fill-amber-800" />
      <rect x="0" y="142" width="520" height="48" className="fill-green-800/80" />
      <text x="260" y="168" textAnchor="middle" fontSize="12" fill="#fff" fontWeight="bold">Mikro orman (Miyawaki) · damla sulama · yerli türler</text>
      <text x="12" y="28" fontSize="12" fontWeight="bold" className="fill-emerald-900 dark:fill-emerald-100">Gölge kuşağı + yeşil koridorlar</text>
    </svg>
  )
}

export function PlanModal({
  n, suggestion, onClose, onOpenSimulator,
}: { n: Neighborhood; suggestion: Suggestion; onClose: () => void; onOpenSimulator: () => void }) {
  const plan = PLAN_DETAILS[suggestion.type]
  const base = calculateRiskScore(n)
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center fade-in">
      <button aria-label="Kapat" onClick={onClose} className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" />
      <div className="slide-in relative w-full sm:w-[680px] max-w-[100vw] max-h-[92vh] overflow-y-auto scroll-thin bg-white dark:bg-[#08261c] rounded-t-3xl sm:rounded-3xl shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start gap-3 px-5 py-4 bg-white/95 dark:bg-[#08261c]/95 backdrop-blur border-b border-black/5 dark:border-white/10">
          <span className="text-3xl">{suggestion.icon}</span>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-black text-[#0b3d2e] dark:text-white leading-tight">{suggestion.title}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{n.name} · {n.districtName} için örnek plan (mevcut risk: {base}/100)</p>
          </div>
          <button onClick={onClose} className="shrink-0 w-9 h-9 rounded-full grid place-items-center bg-[#0b3d2e] text-white hover:bg-emerald-700 transition">✕</button>
        </div>
        <div className="px-5 py-4 space-y-4">
          <PlanSchematic kind={plan.svgKind} />
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{plan.summary}</p>
          <ol className="space-y-2">
            {plan.steps.map((s, i) => (
              <li key={i} className="flex gap-3 items-start">
                <span className="shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black grid place-items-center mt-0.5">{i + 1}</span>
                <span className="text-sm text-slate-700 dark:text-slate-200">{s}</span>
              </li>
            ))}
          </ol>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center">
            {[
              ['⏱️ Süre', plan.duration],
              ['💰 Maliyet (örnek)', plan.cost],
              ['🎯 Beklenen etki', plan.impact],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-black/[0.04] dark:bg-white/5 p-3">
                <div className="text-[10px] font-black tracking-wide text-slate-400">{k}</div>
                <div className="text-xs font-bold text-slate-800 dark:text-white mt-1 leading-snug">{v}</div>
              </div>
            ))}
          </div>
          <button onClick={onOpenSimulator}
            className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm transition">
            🌱 Bu planı İklim Simülatöründe test et →
          </button>
          <p className="text-[11px] text-amber-600 dark:text-amber-300">⚠ Plan, süre ve maliyet değerleri hackathon sunumu için hazırlanmış örnek/simülasyondur; mühendislik projesi yerine geçmez.</p>
        </div>
      </div>
    </div>
  )
}
