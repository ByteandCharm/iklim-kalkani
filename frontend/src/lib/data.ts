export interface Neighborhood {
  id: string
  name: string
  district: string
  districtName: string
  lat: number
  lng: number
  /** Yıllık ortalama sıcaklık (°C) — simülasyon */
  temperature: number
  /** Yıllık toplam yağış (mm) — simülasyon */
  rainfall: number
  /** Sel riski 0-100 — simülasyon */
  floodRisk: number
  /** Yeşil alan oranı (%) — simülasyon */
  greenRatio: number
  /** Isı adası şiddeti (°C farkı) — simülasyon */
  heatIsland: number
  populationDensity: number
  buildingAgeAvg: number
  /** Deniz seviyesinden yükseklik (m) — yaklaşık */
  elevation: number
}

export const DATA_NOTICE =
  'Mahalle iklim verileri eğitim amaçlı SİMÜLASYONDUR. Canlı hava durumu Open-Meteo (ECMWF ERA5 / ICON modelleri) üzerinden gerçek zamanlı çekilir ve kaynak/tarih bilgisi panelde gösterilir.'

export const NEIGHBORHOODS: Neighborhood[] = [
  { id: 'bd-001', name: 'Barbaros', district: 'beylikduzu', districtName: 'Beylikdüzü', lat: 41.0075, lng: 28.6635, temperature: 14.2, rainfall: 650, floodRisk: 30, greenRatio: 18, heatIsland: 3.1, populationDensity: 8500, buildingAgeAvg: 12, elevation: 22 },
  { id: 'bd-002', name: 'Gürpınar', district: 'beylikduzu', districtName: 'Beylikdüzü', lat: 40.9970, lng: 28.6440, temperature: 14.8, rainfall: 630, floodRisk: 25, greenRatio: 22, heatIsland: 2.8, populationDensity: 7200, buildingAgeAvg: 10, elevation: 48 },
  { id: 'es-001', name: 'Mevlana', district: 'esenyurt', districtName: 'Esenyurt', lat: 41.0340, lng: 28.6780, temperature: 14.2, rainfall: 640, floodRisk: 42, greenRatio: 9, heatIsland: 4.1, populationDensity: 16800, buildingAgeAvg: 14, elevation: 95 },
  { id: 'bc-001', name: 'Başakşehir Merkez', district: 'basaksehir', districtName: 'Başakşehir', lat: 41.0940, lng: 28.8090, temperature: 13.8, rainfall: 660, floodRisk: 28, greenRatio: 24, heatIsland: 2.6, populationDensity: 6400, buildingAgeAvg: 8, elevation: 120 },
  { id: 'kc-001', name: 'Küçükçekmece Merkez', district: 'kucukcekmece', districtName: 'Küçükçekmece', lat: 41.0120, lng: 28.7780, temperature: 14.4, rainfall: 660, floodRisk: 62, greenRatio: 11, heatIsland: 3.4, populationDensity: 11200, buildingAgeAvg: 26, elevation: 18 },
  { id: 'bk-001', name: 'Yeşilköy', district: 'bakirkoy', districtName: 'Bakırköy', lat: 40.9708, lng: 28.8194, temperature: 13.9, rainfall: 680, floodRisk: 45, greenRatio: 15, heatIsland: 3.5, populationDensity: 6100, buildingAgeAvg: 25, elevation: 12 },
  { id: 'bk-002', name: 'Ataköy', district: 'bakirkoy', districtName: 'Bakırköy', lat: 40.9730, lng: 28.8600, temperature: 14.4, rainfall: 640, floodRisk: 35, greenRatio: 20, heatIsland: 3.0, populationDensity: 9400, buildingAgeAvg: 18, elevation: 24 },
  { id: 'bg-001', name: 'Göztepe', district: 'bagcilar', districtName: 'Bağcılar', lat: 41.0380, lng: 28.8600, temperature: 14.5, rainfall: 630, floodRisk: 48, greenRatio: 7, heatIsland: 4.6, populationDensity: 17800, buildingAgeAvg: 20, elevation: 62 },
  { id: 'ft-001', name: 'Sultanahmet', district: 'fatih', districtName: 'Fatih', lat: 41.0061, lng: 28.9772, temperature: 14.0, rainfall: 670, floodRisk: 44, greenRatio: 5, heatIsland: 4.5, populationDensity: 14000, buildingAgeAvg: 60, elevation: 28 },
  { id: 'ft-002', name: 'Balat', district: 'fatih', districtName: 'Fatih', lat: 41.0280, lng: 28.9480, temperature: 14.1, rainfall: 655, floodRisk: 52, greenRatio: 4, heatIsland: 4.4, populationDensity: 12500, buildingAgeAvg: 55, elevation: 15 },
  { id: 'sl-001', name: 'Nişantaşı', district: 'sisli', districtName: 'Şişli', lat: 41.0475, lng: 29.0087, temperature: 14.6, rainfall: 690, floodRisk: 38, greenRatio: 6, heatIsland: 5.2, populationDensity: 15000, buildingAgeAvg: 40, elevation: 82 },
  { id: 'sl-002', name: 'Mecidiyeköy', district: 'sisli', districtName: 'Şişli', lat: 41.0670, lng: 28.9920, temperature: 14.7, rainfall: 685, floodRisk: 36, greenRatio: 5, heatIsland: 5.4, populationDensity: 16200, buildingAgeAvg: 32, elevation: 95 },
  { id: 'bt-001', name: 'Etiler', district: 'besiktas', districtName: 'Beşiktaş', lat: 41.0714, lng: 29.0394, temperature: 13.5, rainfall: 720, floodRisk: 55, greenRatio: 12, heatIsland: 4.2, populationDensity: 11200, buildingAgeAvg: 30, elevation: 110 },
  { id: 'bt-002', name: 'Levent', district: 'besiktas', districtName: 'Beşiktaş', lat: 41.0760, lng: 29.0130, temperature: 14.1, rainfall: 700, floodRisk: 50, greenRatio: 8, heatIsland: 4.8, populationDensity: 13500, buildingAgeAvg: 22, elevation: 128 },
  { id: 'kg-001', name: 'Mecidiye', district: 'kagithane', districtName: 'Kâğıthane', lat: 41.0720, lng: 28.9820, temperature: 14.3, rainfall: 710, floodRisk: 74, greenRatio: 9, heatIsland: 3.9, populationDensity: 12800, buildingAgeAvg: 28, elevation: 42 },
  { id: 'sr-001', name: 'Emirgan', district: 'sariyer', districtName: 'Sarıyer', lat: 41.1069, lng: 29.0472, temperature: 13.2, rainfall: 750, floodRisk: 20, greenRatio: 35, heatIsland: 1.8, populationDensity: 4200, buildingAgeAvg: 45, elevation: 35 },
  { id: 'sr-002', name: 'Tarabya', district: 'sariyer', districtName: 'Sarıyer', lat: 41.1340, lng: 29.0530, temperature: 13.1, rainfall: 760, floodRisk: 22, greenRatio: 31, heatIsland: 1.7, populationDensity: 3800, buildingAgeAvg: 38, elevation: 18 },
  { id: 'av-001', name: 'Arnavutköy', district: 'arnavutkoy', districtName: 'Arnavutköy', lat: 41.1750, lng: 28.7420, temperature: 13.6, rainfall: 700, floodRisk: 33, greenRatio: 27, heatIsland: 2.2, populationDensity: 5100, buildingAgeAvg: 16, elevation: 110 },
  { id: 'us-001', name: 'Acıbadem', district: 'uskudar', districtName: 'Üsküdar', lat: 40.9940, lng: 29.0600, temperature: 14.2, rainfall: 705, floodRisk: 42, greenRatio: 16, heatIsland: 3.4, populationDensity: 9100, buildingAgeAvg: 20, elevation: 55 },
  { id: 'us-002', name: 'Çengelköy', district: 'uskudar', districtName: 'Üsküdar', lat: 41.0510, lng: 29.0560, temperature: 13.7, rainfall: 730, floodRisk: 46, greenRatio: 19, heatIsland: 2.9, populationDensity: 7800, buildingAgeAvg: 42, elevation: 14 },
  { id: 'kk-001', name: 'Caddebostan', district: 'kadikoy', districtName: 'Kadıköy', lat: 40.9598, lng: 29.0802, temperature: 14.0, rainfall: 710, floodRisk: 60, greenRatio: 25, heatIsland: 2.5, populationDensity: 8900, buildingAgeAvg: 28, elevation: 16 },
  { id: 'kk-002', name: 'Feneryolu', district: 'kadikoy', districtName: 'Kadıköy', lat: 40.9690, lng: 29.0550, temperature: 14.3, rainfall: 690, floodRisk: 58, greenRatio: 14, heatIsland: 3.2, populationDensity: 10200, buildingAgeAvg: 24, elevation: 32 },
  { id: 'kk-003', name: 'Kozyatağı', district: 'kadikoy', districtName: 'Kadıköy', lat: 40.9720, lng: 29.1010, temperature: 14.4, rainfall: 695, floodRisk: 44, greenRatio: 13, heatIsland: 3.6, populationDensity: 11600, buildingAgeAvg: 19, elevation: 68 },
  { id: 'at-001', name: 'Küçükbakkalköy', district: 'atasehir', districtName: 'Ataşehir', lat: 41.0050, lng: 29.1100, temperature: 14.5, rainfall: 680, floodRisk: 40, greenRatio: 15, heatIsland: 3.7, populationDensity: 10400, buildingAgeAvg: 15, elevation: 88 },
  { id: 'ml-001', name: 'Altayçeşme', district: 'maltepe', districtName: 'Maltepe', lat: 40.9232, lng: 29.1193, temperature: 14.5, rainfall: 660, floodRisk: 70, greenRatio: 12, heatIsland: 3.8, populationDensity: 7800, buildingAgeAvg: 15, elevation: 20 },
  { id: 'kr-001', name: 'Cevizli', district: 'kartal', districtName: 'Kartal', lat: 40.8890, lng: 29.1780, temperature: 14.6, rainfall: 655, floodRisk: 66, greenRatio: 10, heatIsland: 3.5, populationDensity: 9200, buildingAgeAvg: 21, elevation: 26 },
  { id: 'pd-001', name: 'Pendik Merkez', district: 'pendik', districtName: 'Pendik', lat: 40.8875, lng: 29.2288, temperature: 14.7, rainfall: 650, floodRisk: 75, greenRatio: 10, heatIsland: 3.6, populationDensity: 6500, buildingAgeAvg: 18, elevation: 15 },
  { id: 'tu-001', name: 'Tuzla Merkez', district: 'tuzla', districtName: 'Tuzla', lat: 40.8190, lng: 29.2980, temperature: 14.4, rainfall: 640, floodRisk: 68, greenRatio: 17, heatIsland: 3.0, populationDensity: 5900, buildingAgeAvg: 17, elevation: 12 },
  { id: 'kg2-001', name: 'Sultanbeyli Merkez', district: 'sultanbeyli', districtName: 'Sultanbeyli', lat: 41.0090, lng: 29.2690, temperature: 14.6, rainfall: 645, floodRisk: 47, greenRatio: 13, heatIsland: 3.9, populationDensity: 9900, buildingAgeAvg: 19, elevation: 118 },
  { id: 'um-001', name: 'Çarşı', district: 'umraniye', districtName: 'Ümraniye', lat: 41.0210, lng: 29.1250, temperature: 14.3, rainfall: 675, floodRisk: 38, greenRatio: 14, heatIsland: 3.3, populationDensity: 12100, buildingAgeAvg: 23, elevation: 125 },
  { id: 'ck-001', name: 'Çekmeköy Merkez', district: 'cekmekoy', districtName: 'Çekmeköy', lat: 41.0370, lng: 29.1900, temperature: 13.9, rainfall: 690, floodRisk: 31, greenRatio: 26, heatIsland: 2.4, populationDensity: 5600, buildingAgeAvg: 13, elevation: 145 },
]

export function calculateRiskScore(n: Neighborhood): number {
  const flood = n.floodRisk
  const heat = Math.min((n.heatIsland / 5.0) * 100, 100)
  const green = 100 - Math.min((n.greenRatio / 40.0) * 100, 100)
  const building = Math.min((n.buildingAgeAvg / 80.0) * 100, 100)
  const density = Math.min((n.populationDensity / 20000.0) * 100, 100)
  const score = Math.round(0.35 * flood + 0.25 * heat + 0.2 * green + 0.1 * building + 0.1 * density)
  return Math.max(0, Math.min(100, score))
}

export type RiskLevel = 'düşük' | 'orta' | 'yüksek'
export function riskLevel(score: number): RiskLevel {
  if (score >= 65) return 'yüksek'
  if (score >= 35) return 'orta'
  return 'düşük'
}
export function riskColor(score: number): string {
  if (score >= 65) return '#dc2626'
  if (score >= 35) return '#ea580c'
  return '#10b981'
}

/** Deterministik (seeded) sözde aylık veri — simülasyon grafikleri için, id'ye göre sabit */
export function monthlySeries(n: Neighborhood) {
  const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']
  const baseTemp = [6, 7, 10, 13.5, 18, 22.5, 25.5, 25.8, 21.5, 17, 12, 8]
  const baseRain = [100, 85, 75, 55, 40, 30, 25, 30, 50, 85, 105, 115].map(
    (v) => Math.round(v * (n.rainfall / 775)),
  )
  const seed = n.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return months.map((m, i) => {
    const jitter = ((seed * (i + 3) * 37) % 10 - 5) / 10 // -0.5..0.4
    return {
      month: m,
      temperature: +(baseTemp[i] + (n.temperature - 14) + jitter + n.heatIsland * 0.35).toFixed(1),
      rainfall: Math.max(8, baseRain[i] + ((seed * (i + 7) * 13) % 12 - 6)),
    }
  })
}

/** Saatlik sıcaklık eğrisi (günlük döngü) — gerçek canlı veri paneli yoksa simülasyon gösterimi */
export function tempAtHour(n: Neighborhood, hour: number): number {
  const dailyMean = n.temperature + 3.5 // gündüz ortalaması yaklaşımı
  const amplitude = 6.5
  const t = dailyMean + n.heatIsland * 0.5 + amplitude * Math.sin(((hour - 9) / 24) * Math.PI * 2)
  return Math.round(t * 10) / 10
}

export interface Suggestion {
  type: 'kanalizasyon' | 'kentsel_donusum' | 'yesil_alan' | 'mikro_orman'
  title: string
  description: string
  priority: 'kritik' | 'yüksek' | 'orta' | 'düşük'
  icon: string
}

export function generateSuggestions(n: Neighborhood, score: number): Suggestion[] {
  const out: Suggestion[] = []
  if (n.floodRisk >= 50) {
    out.push({
      type: 'kanalizasyon',
      title: 'Sel Riski Azaltma — Kanalizasyon & Drenaj Planı',
      description: `Sel riski ${n.floodRisk}/100 ile yüksek. Yağmur suyu hatlarının kapasite artırımı, mazgal genişletme ve dere yataklarında taşkın önleme önerilir.`,
      priority: 'kritik',
      icon: '💧',
    })
  }
  if (n.heatIsland >= 3.5) {
    out.push({
      type: 'yesil_alan',
      title: 'Isı Adası Azaltma — Ağaçlandırma Planı',
      description: `Isı adası şiddeti ${n.heatIsland}°C. Cadde ağaçlandırması ve yeşil çatı uygulamalarıyla yüzey sıcaklığı düşürülebilir.`,
      priority: 'yüksek',
      icon: '🌳',
    })
  }
  if (n.greenRatio < 15) {
    out.push({
      type: 'mikro_orman',
      title: 'Yeşil Alan Artırma — Mikro Orman',
      description: `Yeşil alan oranı %${n.greenRatio}. Boş parsellerde Miyawaki yöntemiyle yoğun dikim önerilir.`,
      priority: 'orta',
      icon: '🌲',
    })
  }
  if (score >= 60 || n.buildingAgeAvg >= 40) {
    out.push({
      type: 'kentsel_donusum',
      title: 'Kentsel Dönüşüm & Dayanıklılık Planı',
      description: `Ortalama bina yaşı ${n.buildingAgeAvg} yıl. Deprem + iklim riskine karşı İBB ile uyumlu dönüşüm ve güçlendirme planı önerilir.`,
      priority: score >= 65 ? 'kritik' : 'yüksek',
      icon: '🏗️',
    })
  }
  if (out.length === 0) {
    out.push({
      type: 'yesil_alan',
      title: 'Dayanıklılığı Koru — Yeşil Altyapı Bakımı',
      description: 'Mevcut yeşil doku korunmalı; kuraklığa dayanıklı bitki seçimi ve su tasarruflu sulama sürdürülmelidir.',
      priority: 'düşük',
      icon: '🍃',
    })
  }
  return out
}

export const PLAN_DETAILS: Record<
  Suggestion['type'],
  { summary: string; steps: string[]; duration: string; cost: string; impact: string; svgKind: 'sewer' | 'urban' | 'green' }
> = {
  kanalizasyon: {
    summary:
      'Örnek uygulama planı: Mevcut yağmur suyu hattı yetersiz kalan kesimlerde hat çapı büyütülür, ana kolektör yenilenir ve cadde üst kotlarına geçirgen yüzeyler eklenir.',
    steps: [
      'Mevcut hat envanteri ve kapasite hesabı (yağış şiddet eğrileriyle)',
      'Kritik kesimlerde Ø1200–Ø1800 kolektör hattı yenilemesi',
      'Yağmur bahçesi ve biyolojik hendek ile yüzey akışının yavaşlatılması',
      'Akıllı sensörlü mazgallar ve seviye izleme istasyonları',
      'Yıllık bakım protokolü ve taşkın erken uyarı entegrasyonu',
    ],
    duration: '12–18 ay',
    cost: 'Yaklaşık 85–140M ₺ (örnek ölçek, simülasyon)',
    impact: 'Sel riski puanında tahmini -25 ila -35 puan',
    svgKind: 'sewer',
  },
  kentsel_donusum: {
    summary:
      'Örnek uygulama planı: Riskli yapıların tespiti, ada bazlı dönüşüm, yeşil çatı ve pasif soğutma standartlarıyla birlikte çok riskli (deprem + sel + sıcak) binaların yenilenmesi.',
    steps: [
      'Bina bazlı risk taraması (yaş, taşıyıcı sistem, kot)',
      'Ada bazlı uzlaşma ve hak sahipliği haritaları',
      'Su baskınına dayanıklı giriş kotları ve yangın/deprem kaçış koridorları',
      'Yeşil çatı, güneş kırıcı cephe ve ısı yalıtımı şartnamesi',
      'Aşamalı inşaat: geçici barınma ve mahalle yaşamını sürdürme planı',
    ],
    duration: '24–36 ay',
    cost: 'Ada başına değişken (örnek: 400–900M ₺, simülasyon)',
    impact: 'Genel risk puanında tahmini -20 ila -30 puan; deprem güvenliği artar',
    svgKind: 'urban',
  },
  yesil_alan: {
    summary:
      'Örnek uygulama planı: Cadde ve refüjlerde gölge ağaç kuşağı, bina cephelerinde sarmaşık/yeşil duvar ve otopark üstü pergola yeşillendirmesi.',
    steps: [
      'Gölge açığı haritası (termal uydu + yerinde ölçüm)',
      'Kuraklığa dayanıklı, derin köklü tür seçimi (ıhlamur, çınar, akçaağaç)',
      'Damla sulama ve yağmur suyu toplama kuyuları',
      'Yeşil çatı teşvik paketi ve bina yönetmelik güncellemesi',
      'Yıllık gölge/sıcaklık etki ölçümü ve raporlama',
    ],
    duration: '6–12 ay',
    cost: 'Ağaç başına yaklaşık 8–15 bin ₺ dikim+bakım (simülasyon tahmini)',
    impact: 'Isı adası -1,0 ila -2,0°C; risk puanında -8 ila -15 puan',
    svgKind: 'green',
  },
  mikro_orman: {
    summary:
      'Örnek uygulama planı: 300–500 m² boş parsellerde Miyawaki yöntemiyle 3–5 kata kadar yoğun yerli tür dikimi; 3 yılda orman dokusu oluşur.',
    steps: [
      'Toprak analizi ve malç hazırlığı',
      'Yerli türlerle sık dikim (m² başına 3–5 fidan)',
      'İlk 2 yıl damla sulama, sonrasında kendini besleyen ekosistem',
      'Okul ve gönüllü bakım programı (topluluk katılımı)',
      'Biyoçeşitlilik ve sıcaklık etki izlemesi',
    ],
    duration: '3 yıl (olgunlaşma)',
    cost: 'm² başına yaklaşık 2.500–4.000 ₺ (simülasyon tahmini)',
    impact: 'Yeşil oran +%3–6; risk puanında -5 ila -12 puan',
    svgKind: 'green',
  },
}

export function nearestNeighborhood(lat: number, lng: number): Neighborhood {
  let best = NEIGHBORHOODS[0]
  let bd = Infinity
  for (const n of NEIGHBORHOODS) {
    const d = (n.lat - lat) ** 2 + (n.lng - lng) ** 2
    if (d < bd) {
      bd = d
      best = n
    }
  }
  return best
}

export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return Math.round(2 * R * Math.asin(Math.sqrt(a)) * 10) / 10
}
