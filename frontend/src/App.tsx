import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type L from 'leaflet'
import MapView, { LAYERS, type LayerKey } from './components/MapView'
import DetailPanel from './components/DetailPanel'
import AiChat from './components/AiChat'
import { DrawerShell, EarlyWarnings, ComparePanel, SimulatorPanel, PlanModal } from './components/Panels'
import {
  NEIGHBORHOODS, calculateRiskScore, riskLevel, generateSuggestions, monthlySeries,
  nearestNeighborhood, distanceKm, type Neighborhood, type Suggestion,
} from './lib/data'
import { fetchLiveWeather, type LiveWeather } from './lib/weather'

type Theme = 'light' | 'dark' | 'system'
type Drawer = 'warnings' | 'compare' | 'simulator' | 'about' | null

const ISTANBUL_CENTER = { lat: 41.0082, lng: 28.9784 }

const LEGENDS: Record<LayerKey, { unit: string; stops: [string, string][]; labels: string[] }> = {
  risk: { unit: 'puan', stops: [['#10b981', '0'], ['#eab308', '35'], ['#ea580c', '65'], ['#dc2626', '100']], labels: ['Düşük', 'Orta', 'Yüksek'] },
  temp: { unit: '°C ort.', stops: [['#22c55e', '13°'], ['#eab308', '14°'], ['#f97316', '15°'], ['#dc2626', '16°+']], labels: ['Serin', '', '', 'Sıcak'] },
  rain: { unit: 'mm/yıl', stops: [['#84cc16', '620'], ['#22d3ee', '660'], ['#0ea5e9', '700'], ['#2563eb', '760']], labels: ['Az', '', '', 'Çok'] },
  flood: { unit: 'puan', stops: [['#22c55e', '20'], ['#eab308', '45'], ['#f97316', '60'], ['#dc2626', '80']], labels: ['Düşük', '', '', 'Yüksek'] },
  heat: { unit: '°C fark', stops: [['#22c55e', '1°'], ['#eab308', '2,5°'], ['#f97316', '3,5°'], ['#dc2626', '5°+']], labels: ['Hafif', '', '', 'Şiddetli'] },
  green: { unit: '% oran', stops: [['#dbeafe', '%5'], ['#93c5fd', '%10'], ['#2563eb', '%18'], ['#16294d', '%30+']], labels: ['Az', '', '', 'Çok'] },
}

export default function App() {
  // Varsayılan tema: beyaz/açık. Daha önce "sistem" seçilmişse de beyaza alınır (kullanıcı isteği).
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('ik-theme') === 'dark' ? 'dark' : 'light'))
  const [chatOpen, setChatOpen] = useState(false)
  const [dark, setDark] = useState(false)
  const [selected, setSelected] = useState<Neighborhood | null>(null)
  const [layer, setLayer] = useState<LayerKey>('risk')
  const [hour, setHour] = useState(() => new Date().getHours())
  const [playing, setPlaying] = useState(false)
  const [drawer, setDrawer] = useState<Drawer>(null)
  const [plan, setPlan] = useState<Suggestion | null>(null)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [favs, setFavs] = useState<string[]>(() => JSON.parse(localStorage.getItem('ik-favs') || '[]'))
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null)
  const [locMsg, setLocMsg] = useState<string | null>(null)
  const [liveById, setLiveById] = useState<Record<string, LiveWeather>>({})
  const [cityLive, setCityLive] = useState<LiveWeather | null>(null)
  const [liveLoading, setLiveLoading] = useState(false)
  const [liveError, setLiveError] = useState<string | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const liveCache = useRef<Set<string>>(new Set())

  useEffect(() => { localStorage.setItem('ik-theme', theme) }, [theme])
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => setDark(theme === 'system' ? mq.matches : theme === 'dark')
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])
  useEffect(() => { localStorage.setItem('ik-favs', JSON.stringify(favs)) }, [favs])

  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setHour((h) => (h + 1) % 24), 650)
    return () => clearInterval(t)
  }, [playing])

  const loadLive = useCallback(async (n: Neighborhood) => {
    if (liveCache.current.has(n.id)) return
    liveCache.current.add(n.id)
    setLiveLoading(true)
    try {
      const w = await fetchLiveWeather(n.lat, n.lng)
      setLiveById((m) => ({ ...m, [n.id]: w }))
      setLiveError(null)
    } catch (e) {
      liveCache.current.delete(n.id)
      setLiveError('ağ hatası')
    } finally {
      setLiveLoading(false)
    }
  }, [])

  useEffect(() => {
    let alive = true
    fetchLiveWeather(ISTANBUL_CENTER.lat, ISTANBUL_CENTER.lng)
      .then((w) => { if (alive) setCityLive(w) })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  const selectNeighborhood = useCallback((n: Neighborhood, fly = true) => {
    setSelected(n)
    setSearchOpen(false)
    setQuery('')
    if (fly && mapRef.current) mapRef.current.flyTo([n.lat, n.lng], Math.max(mapRef.current.getZoom(), 11), { duration: 1.1 })
    void loadLive(n)
  }, [loadLive])

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return NEIGHBORHOODS.filter((n) => (n.name + ' ' + n.districtName).toLowerCase().includes(q)).slice(0, 8)
  }, [query])

  const stats = useMemo(() => {
    const scores = NEIGHBORHOODS.map(calculateRiskScore)
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    const maxN = NEIGHBORHOODS.reduce((a, b) => (calculateRiskScore(a) >= calculateRiskScore(b) ? a : b))
    const avgGreen = Math.round((NEIGHBORHOODS.reduce((a, b) => a + b.greenRatio, 0) / NEIGHBORHOODS.length) * 10) / 10
    return { avg, maxN, maxScore: calculateRiskScore(maxN), avgGreen, count: NEIGHBORHOODS.length }
  }, [])

  const toggleFav = (id: string) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))
  const toggleCompare = (id: string) =>
    setCompareIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : ids.length >= 3 ? ids : [...ids, id]))

  const locateMe = () => {
    setLocMsg('Konum alınıyor…')
    if (!('geolocation' in navigator)) { setLocMsg('Tarayıcı konum desteklemiyor.'); return }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords
        setUserPos({ lat, lng })
        const near = nearestNeighborhood(lat, lng)
        setLocMsg(`${near.name} (${near.districtName}) bölgesine ${distanceKm(lat, lng, near.lat, near.lng)} km · detay paneli açıldı`)
        selectNeighborhood(near, false)
      },
      () => setLocMsg('Konum izni verilmedi. Tarayıcı ayarlarından izin verip tekrar deneyin.'),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const downloadReport = (n: Neighborhood) => {
    const score = calculateRiskScore(n)
    const monthly = monthlySeries(n)
    const sugg = generateSuggestions(n, score)
    const live = liveById[n.id]
    const text = [
      'İKLİM KALKANI — MAHALLE İKLİM RAPORU',
      '====================================',
      `Mahalle: ${n.name} / ${n.districtName} — İstanbul`,
      `Koordinat: ${n.lat.toFixed(4)}, ${n.lng.toFixed(4)} · Rakım: ${n.elevation} m`,
      `Rapor tarihi: ${new Date().toLocaleString('tr-TR')}`,
      '',
      `İklim Risk Puanı (simülasyon): ${score}/100 (${riskLevel(score)})`,
      `Sel riski: ${n.floodRisk}/100 | Isı adası: +${n.heatIsland}°C | Yeşil alan: %${n.greenRatio}`,
      `Yıllık ortalama sıcaklık: ${n.temperature}°C | Yıllık yağış: ${n.rainfall} mm`,
      `Ortalama bina yaşı: ${n.buildingAgeAvg} yıl | Nüfus yoğunluğu: ${n.populationDensity.toLocaleString('tr-TR')}/km²`,
      '',
      ...(live ? [`Canlı hava (Open-Meteo, ${live.source}): ${live.temperature.toFixed(1)}°C, hissedilen ${live.feelsLike.toFixed(1)}°C, nem %${live.humidity}, rüzgar ${live.windSpeed.toFixed(1)} km/s (ölçüm: ${live.time})`] : ['Canlı hava: bu raporda yok (simülasyon kullanılmıştır).']),
      '',
      '12 aylık özet (simülasyon):',
      monthly.map((m) => `  ${m.month}: ${m.temperature}°C, ${m.rainfall} mm`).join('\n'),
      '',
      'AI çözüm önerileri:',
      sugg.map((s, i) => `  ${i + 1}. ${s.title} [öncelik: ${s.priority}] — ${s.description}`).join('\n'),
      '',
      'VERİ ŞEFFAFLIĞI: Mahalle iklim değerleri eğitim amaçlı simülasyondur. Canlı hava durumu Open-Meteo (ECMWF) kaynaklıdır.',
      'COP 31 temalı lise hackathon projesi — İKLİM KALKANI',
    ].join('\n')
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `iklim-kalkani-${n.name.toLocaleLowerCase('tr-TR').replace(/\s+/g, '-')}-raporu.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const todayLabel = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
  const legend = LEGENDS[layer]

  return (
    <div className={`h-full w-full flex flex-col ${dark ? 'bg-[#04150f] text-white' : 'bg-white text-slate-900'}`}>
      {/* Harita filtreleri: yeşil alanları koyu maviye çevirir */}
      <svg width="0" height="0" style={{ position: 'absolute', width: 0, height: 0 }} aria-hidden="true">
        <defs>
          <filter id="ik-plantoblue" colorInterpolationFilters="sRGB">
            {/* Sadece yeşil alanlar (park/orman) koyu maviye çevrilir; haritanın geri kalanı
                (şehir, yollar, deniz) orijinal renklerinde kalır. */}
            <feFlood floodColor="#1d3a6e" floodOpacity="1" result="navy" />
            <feColorMatrix in="SourceGraphic" type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2 4.6 -2.6 0 0" result="mask" />
            <feComposite in="navy" in2="mask" operator="in" result="colored" />
            <feComposite in="colored" in2="SourceGraphic" operator="over" />
          </filter>
        </defs>
      </svg>
      {/* Header */}
      <header className="relative z-40 flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-2.5 bg-white dark:bg-[#0a2e22] text-slate-900 dark:text-white border-b border-emerald-900/10 dark:border-white/10 shadow-sm">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500 grid place-items-center text-xl shadow-inner shrink-0">🛡️</div>
          <div className="leading-tight">
            <div className="font-black tracking-wide text-base sm:text-lg whitespace-nowrap text-[#0b3d2e] dark:text-white">İKLİM <span className="text-emerald-600 dark:text-emerald-300">KALKANI</span></div>
            <div className="text-[10px] text-slate-400 dark:text-emerald-100/70 hidden lg:block whitespace-nowrap">İstanbul İklim Risk Haritası · COP 31 Hackathon</div>
          </div>
        </div>

        <nav className="ml-auto flex items-center gap-1 sm:gap-2">
          <button onClick={() => setDrawer('warnings')} className="px-2.5 sm:px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-200 border border-red-200 dark:border-red-500/30 hover:bg-red-500 hover:text-white transition whitespace-nowrap">🚨 <span className="hidden md:inline">Erken Uyarı</span></button>
          <button onClick={() => setDrawer('compare')} className="hidden lg:inline-flex px-3.5 py-2 rounded-full text-sm font-bold bg-emerald-50 text-emerald-900 dark:bg-white/10 dark:text-emerald-100 border border-emerald-200 dark:border-white/15 hover:bg-emerald-500 hover:text-white transition whitespace-nowrap">⚖️ Karşılaştır{compareIds.length ? ` (${compareIds.length})` : ''}</button>
          <button onClick={() => setDrawer('simulator')} className="px-2.5 sm:px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-white transition whitespace-nowrap">🌱 <span className="hidden md:inline">Simülatör</span></button>
          <button onClick={() => setDrawer('about')} className="hidden md:inline-flex px-3.5 py-2 rounded-full text-sm font-bold bg-emerald-50 text-emerald-900 dark:bg-white/10 dark:text-emerald-100 border border-emerald-200 dark:border-white/15 hover:bg-emerald-500 hover:text-white transition">ℹ️ Veriler</button>
          <select value={theme} onChange={(e) => setTheme(e.target.value as Theme)} aria-label="Tema seç"
            className="px-2 py-2 rounded-full text-xs sm:text-sm font-bold bg-emerald-50 dark:bg-white/10 text-slate-700 dark:text-white border border-emerald-200 dark:border-white/15 hover:bg-emerald-100 transition [&>option]:text-black outline-none">
            <option value="light">☀️ Açık</option>
            <option value="dark">🌙 Koyu</option>
            <option value="system">💻 Sistem</option>
          </select>
        </nav>
      </header>

      {/* Map area */}
      <div className="relative flex-1 overflow-hidden">
        <MapView
          neighborhoods={NEIGHBORHOODS}
          selectedId={selected?.id ?? null}
          layer={layer}
          dark={dark}
          hour={hour}
          userPos={userPos}
          onSelect={(n) => selectNeighborhood(n, false)}
          registerMap={(m) => { mapRef.current = m }}
        />

        {/* Search (Ventusky-style top bar) */}
        <div className="absolute z-20 top-3 left-3 right-14 sm:right-auto sm:w-[420px]">
          <div className="flex items-center gap-1.5 bg-white dark:bg-[#0a2e22] rounded-full shadow-xl border border-black/5 dark:border-white/10 p-1.5">
            <span className="pl-2 text-slate-400">🔍</span>
            <input value={query} onChange={(e) => { setQuery(e.target.value); setSearchOpen(true) }}
              onFocus={() => setSearchOpen(true)} placeholder="Mahalle veya ilçe ara… (ör. Kadıköy)"
              className="flex-1 min-w-0 bg-transparent outline-none text-sm font-medium text-slate-800 dark:text-white placeholder:text-slate-400" />
            <button onClick={locateMe} title="Konumumu bul"
              className="shrink-0 w-9 h-9 rounded-full bg-[#2563eb] hover:bg-blue-500 text-white grid place-items-center transition" aria-label="Konumumu bul">➤</button>
          </div>
          {searchOpen && query.trim() && (
            <div className="mt-2 bg-white dark:bg-[#0a2e22] rounded-2xl shadow-2xl border border-black/5 dark:border-white/10 overflow-hidden max-h-72 overflow-y-auto scroll-thin">
              {searchResults.length === 0 ? (
                <p className="px-4 py-3 text-sm text-slate-500">Sonuç yok. Örnek: “Bakırköy”, “Levent”, “Pendik” deneyin.</p>
              ) : searchResults.map((n) => {
                const s = calculateRiskScore(n)
                return (
                  <button key={n.id} onClick={() => selectNeighborhood(n)} className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-emerald-50 dark:hover:bg-white/5 transition">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s >= 65 ? '#dc2626' : s >= 35 ? '#ea580c' : '#10b981' }} />
                    <span className="flex-1 min-w-0">
                      <span className="block font-bold text-sm text-slate-800 dark:text-white truncate">{n.name}</span>
                      <span className="block text-xs text-slate-400">{n.districtName} · Risk {s}/100</span>
                    </span><span>→</span>
                  </button>
                )
              })}
            </div>
          )}
          {locMsg && (
            <div className="mt-2 bg-[#0b3d2e] text-white text-xs font-semibold rounded-2xl px-3.5 py-2.5 shadow-xl fade-in flex gap-2 items-center">
              <span className="flex-1">{locMsg}</span>
              <button onClick={() => setLocMsg(null)} aria-label="Kapat" className="opacity-80 hover:opacity-100">✕</button>
            </div>
          )}
        </div>

        {/* Layer pills (left, Ventusky-style) */}
        <div className="absolute z-20 left-3 top-[168px] sm:top-[76px] flex sm:flex-col gap-1.5 max-w-[calc(100vw-24px)] overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 scroll-thin">
          {LAYERS.map((l) => (
            <button key={l.key} onClick={() => setLayer(l.key)}
              className={`shrink-0 inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full text-xs font-bold shadow-lg transition whitespace-nowrap ${layer === l.key ? 'bg-[#0b3d2e] text-white ring-2 ring-emerald-400' : 'bg-white/90 dark:bg-[#0a2e22]/90 text-slate-700 dark:text-slate-100 hover:bg-emerald-100 dark:hover:bg-emerald-800'}`}>
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 grid place-items-center text-[13px]">{l.icon}</span>
              {l.label}
            </button>
          ))}
        </div>

        {/* Legend (right gradient, Ventusky-style) */}
        <div className="absolute z-20 right-3 top-[76px] hidden sm:flex flex-col items-center gap-1 pointer-events-none">
          <span className="text-[10px] font-black bg-white/90 dark:bg-black/50 text-slate-700 dark:text-white px-2 py-0.5 rounded-md shadow">{legend.unit}</span>
          <div className="flex rounded-lg overflow-hidden shadow-xl border border-white/40">
            <div className="w-5 h-44 flex flex-col-reverse">
              {legend.stops.map(([c]) => <div key={c} className="flex-1" style={{ background: c }} />)}
            </div>
            <div className="flex flex-col-reverse justify-between py-0.5 pl-1">
              {legend.stops.map(([, t]) => <span key={t} className="text-[10px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,.8)] leading-none">{t}</span>)}
            </div>
          </div>
          <span className="text-[9px] font-semibold text-slate-700 dark:text-white/90 drop-shadow-[0_1px_2px_rgba(255,255,255,.9)] dark:drop-shadow-[0_1px_2px_rgba(0,0,0,.9)]">{legend.labels[0]} ← → {legend.labels[legend.labels.length - 1]}</span>
        </div>

        {/* Stats card — küçük, sol alt */}
        <div className="absolute z-20 left-3 bottom-3 hidden md:block bg-white/95 dark:bg-[#0a2e22]/95 backdrop-blur rounded-xl shadow-lg border border-black/5 dark:border-white/10 px-2.5 py-2 w-[172px]">
          <h3 className="text-[8px] font-black tracking-widest text-slate-400">İSTANBUL GENELİ (SİMÜLASYON)</h3>
          <div className="grid grid-cols-2 gap-x-2 gap-y-1 mt-1.5 text-center">
            <div><div className="text-sm font-black leading-none text-[#0b3d2e] dark:text-white">{stats.avg}</div><div className="text-[7px] text-slate-400 font-bold mt-0.5">ORT. RİSK</div></div>
            <div><div className="text-sm font-black leading-none text-emerald-600">{stats.count}</div><div className="text-[7px] text-slate-400 font-bold mt-0.5">MAHALLE</div></div>
            <div><div className="text-sm font-black leading-none text-emerald-600">%{stats.avgGreen}</div><div className="text-[7px] text-slate-400 font-bold mt-0.5">YEŞİL ORT.</div></div>
            <button onClick={() => selectNeighborhood(stats.maxN)} title="En riskli mahalleyi aç" className="rounded-lg bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 transition py-0.5">
              <div className="text-[11px] font-black leading-none text-red-600">{stats.maxScore} ⚠</div>
              <div className="text-[7px] text-slate-400 font-bold truncate px-1 mt-0.5">{stats.maxN.name.toUpperCase()}</div>
            </button>
          </div>
          {favs.length > 0 && (
            <button onClick={() => setDrawer('compare')} className="mt-1.5 w-full text-left text-[10px] font-bold text-amber-600 dark:text-amber-300 hover:underline">
              ★ {favs.length} favori — görmek için tıklayın
            </button>
          )}
        </div>

        {/* Detail panel */}
        {selected && (
          <DetailPanel
            n={selected}
            live={liveById[selected.id] ?? null}
            liveLoading={liveLoading}
            liveError={liveError}
            hour={hour}
            isFav={favs.includes(selected.id)}
            onToggleFav={() => toggleFav(selected.id)}
            onClose={() => setSelected(null)}
            onOpenPlan={(s) => setPlan(s)}
            onOpenSimulator={() => setDrawer('simulator')}
            onDownloadReport={() => downloadReport(selected)}
            onAddCompare={() => { if (!compareIds.includes(selected.id)) toggleCompare(selected.id); setDrawer('compare') }}
            inCompare={compareIds.includes(selected.id)}
          />
        )}

        {/* Hint toast (no selection) */}
        {!selected && (
          <div className="absolute z-20 left-1/2 -translate-x-1/2 bottom-28 sm:bottom-32 pointer-events-none hidden sm:block">
            <div className="bg-[#0b3d2e]/90 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-xl backdrop-blur">
              🗺️ Bir mahalleye tıklayın — risk analizi, canlı hava ve yapay zekâ planları açılsın
            </div>
          </div>
        )}

        {/* AI sohbet — sağ alt */}
        {!chatOpen && (
          <button
            onClick={() => setChatOpen(true)}
            aria-label="İklim asistanını aç"
            className="absolute z-40 right-4 bottom-4 inline-flex items-center gap-2 pl-3 pr-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-2xl transition hover:scale-[1.03] active:scale-95"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
            İklim Asistanı
            <span className="absolute -top-0.5 -left-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white" aria-hidden />
          </button>
        )}
        {chatOpen && (
          <AiChat
            onClose={() => setChatOpen(false)}
            onSelect={(n) => selectNeighborhood(n)}
            onAction={(kind) => {
              setChatOpen(false)
              if (kind === 'locate') { locateMe(); return }
              setDrawer(kind)
            }}
          />
        )}
      </div>

      {/* Bottom time bar (Ventusky-style) */}
      <div className="relative z-30 bg-white dark:bg-[#0a2e22] text-slate-800 dark:text-white border-t border-emerald-900/10 dark:border-white/10 shadow-[0_-4px_20px_rgba(0,0,0,.06)] px-3 sm:px-5 py-2.5">
        <div className="flex items-center gap-2 sm:gap-3">
          <button onClick={() => setHour((h) => (h + 23) % 24)} aria-label="Önceki saat" className="w-10 h-10 shrink-0 rounded-full bg-emerald-50 dark:bg-white/10 text-emerald-800 dark:text-white hover:bg-emerald-500 hover:text-white grid place-items-center transition">⏮</button>
          <button onClick={() => setPlaying((x) => !x)} aria-label={playing ? 'Duraklat' : 'Oynat'} className="w-11 h-11 shrink-0 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white grid place-items-center text-lg transition shadow-lg">{playing ? '⏸' : '▶'}</button>
          <button onClick={() => setHour((h) => (h + 1) % 24)} aria-label="Sonraki saat" className="w-10 h-10 shrink-0 rounded-full bg-emerald-50 dark:bg-white/10 text-emerald-800 dark:text-white hover:bg-emerald-500 hover:text-white grid place-items-center transition">⏭</button>
          <span className="shrink-0 hidden sm:inline-flex bg-[#0b3d2e] text-white font-black text-xs px-3.5 py-2 rounded-full">📅 {todayLabel}</span>
          <div className="flex-1 relative pt-5 pb-1 px-1">
            <span className="absolute -top-0.5 text-[11px] font-black bg-emerald-500 px-2 py-0.5 rounded-md shadow transition-all" style={{ left: `calc(${hour / 23 * 100}% - 16px)` }}>
              {String(hour).padStart(2, '0')}:00
            </span>
            <input type="range" min={0} max={23} step={1} value={hour} onChange={(e) => { setHour(+e.target.value); setPlaying(false) }}
              className="w-full" aria-label="Saat seç" />
            <div className="flex justify-between text-[10px] text-slate-400 dark:text-emerald-100/60 font-bold -mt-0.5">
              <span>00:00</span><span className="hidden sm:inline">06:00</span><span>12:00</span><span className="hidden sm:inline">18:00</span><span>23:00</span>
            </div>
          </div>
          <span className="shrink-0 text-right leading-tight hidden md:block">
            <span className="block text-[10px] text-slate-400 dark:text-emerald-100/60 font-bold">GÖRÜNÜM SAATİ</span>
            <span className="block font-black">{String(hour).padStart(2, '0')}:00 {selected ? `· ${selected.name}` : '· İstanbul'}</span>
          </span>
        </div>
      </div>

      {/* Mobile quick nav */}
      <nav className="sm:hidden relative z-30 grid grid-cols-4 bg-white dark:bg-[#08261c] text-emerald-900 dark:text-white border-t border-emerald-900/10 dark:border-white/10 text-[11px] font-bold">
        <button onClick={() => setDrawer('warnings')} className="py-2.5">🚨 Uyarı</button>
        <button onClick={() => setDrawer('compare')} className="py-2.5">⚖️ Karşılaştır</button>
        <button onClick={() => setDrawer('simulator')} className="py-2.5">🌱 Simülatör</button>
        <button onClick={() => setDrawer('about')} className="py-2.5">ℹ️ Veriler</button>
      </nav>

      {/* Drawers */}
      {drawer === 'warnings' && (
        <DrawerShell title="🚨 Erken Uyarı Paneli" subtitle="Sıcaklık, yağış ve sel riskleri — canlı + simülasyon" onClose={() => setDrawer(null)}>
          <EarlyWarnings live={cityLive} hour={hour} onSelect={(n) => { selectNeighborhood(n); setDrawer(null) }} />
        </DrawerShell>
      )}
      {drawer === 'compare' && (
        <DrawerShell title="⚖️ Mahalle Karşılaştırma" subtitle="En fazla 3 mahalleyi yan yana inceleyin" onClose={() => setDrawer(null)}>
          <ComparePanel ids={compareIds} onToggle={toggleCompare} onSelect={(n) => { selectNeighborhood(n); setDrawer(null) }} />
        </DrawerShell>
      )}
      {drawer === 'simulator' && (
        <DrawerShell title="🌱 İklim Simülatörü" subtitle="Ağaçlandırma ve yeşil yatırımın risk puanına etkisini test edin" onClose={() => setDrawer(null)}>
          <SimulatorPanel initial={selected} />
        </DrawerShell>
      )}
      {drawer === 'about' && (
        <DrawerShell title="ℹ️ Veri Kaynakları & Şeffaflık" subtitle="Hangisi gerçek, hangisi simülasyon?" onClose={() => setDrawer(null)}>
          <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 p-4">
              <h3 className="font-black text-emerald-800 dark:text-emerald-200">✅ GERÇEK (CANLI) VERİ</h3>
              <p className="mt-1">Mahalle panelindeki <b>anlık sıcaklık, hissedilen sıcaklık, nem, rüzgar, basınç</b> ve <b>7 günlük tahmin</b>, Open-Meteo API üzerinden ECMWF ICON modeliyle gerçek zamanlı çekilir. Kaynak ve ölçüm saati her panelde gösterilir. İnternet yoksa uygulama simülasyona düşer ve bunu açıkça belirtir.</p>
            </div>
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 p-4">
              <h3 className="font-black text-amber-800 dark:text-amber-200">🧪 SİMÜLASYON VERİSİ</h3>
              <p className="mt-1">Mahallelerin <b>risk puanı</b>, sel riski, ısı adası, yeşil alan oranı, bina yaşı ve 12 aylık grafikleri eğitim amaçlı üretilmiştir (formül: %35 sel + %25 ısı adası + %20 yeşil açığı + %10 bina yaşı + %10 nüfus yoğunluğu). Resmi planlama için MGM, İSKİ ve İBB verileri kullanılmalıdır.</p>
            </div>
            <div className="rounded-2xl bg-black/[0.03] dark:bg-white/5 p-4">
              <h3 className="font-black">🛠️ Teknoloji</h3>
              <p className="mt-1">React + TypeScript + Tailwind CSS (frontend), Leaflet (harita), FastAPI (backend — <code>backend/main.py</code>). Harita: OpenStreetMap / CARTO. Tema: açık / koyu / sistem.</p>
            </div>
            <div className="rounded-2xl bg-black/[0.03] dark:bg-white/5 p-4">
              <h3 className="font-black">🎯 Proje hakkında</h3>
              <p className="mt-1">İKLİM KALKANI, COP 31 temalı lise hackathon projesi olarak; İstanbul mahallelerinin iklim değişikliğine uyumunu herkesin anlayabileceği risk puanları, erken uyarılar ve uygulanabilir örnek planlarla (kanalizasyon, kentsel dönüşüm, ağaçlandırma) sunar.</p>
            </div>
            <button onClick={() => { setDrawer(null); locateMe() }} className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm transition">📍 Konumuma Göre Bölgemi Göster</button>
          </div>
        </DrawerShell>
      )}

      {plan && selected && (
        <PlanModal n={selected} suggestion={plan} onClose={() => setPlan(null)}
          onOpenSimulator={() => { setPlan(null); setDrawer('simulator') }} />
      )}
    </div>
  )
}
