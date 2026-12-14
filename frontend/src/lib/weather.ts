export interface LiveWeather {
  temperature: number
  feelsLike: number
  humidity: number
  windSpeed: number
  windDirection: number
  pressure: number
  precipProb: number
  precipNow: number
  weatherCode: number
  isDay: number
  time: string
  source: string
  fetchedAt: string
  daily: { date: string; tempMax: number; tempMin: number; precipProbMax: number; precipSum: number }[]
  hourlyTemp: number[] // 24 saat
}

export function weatherLabel(code: number): string {
  if (code === 0) return 'Açık'
  if (code <= 2) return 'Parçalı Bulutlu'
  if (code === 3) return 'Kapalı'
  if (code === 45 || code === 48) return 'Sisli'
  if (code >= 51 && code <= 57) return 'Çisenti'
  if (code >= 80 && code <= 82) return 'Sağanak Yağış'
  if ((code >= 61 && code <= 67) || (code >= 95 && code <= 99)) return 'Yağışlı'
  if (code >= 71 && code <= 77) return 'Kar Yağışı'
  return 'Değişken'
}

/** Open-Meteo — ücretsiz, anahtarsız, gerçek hava verisi. Kaynak: ECMWF ICON / ERA5 modelleri. */
export async function fetchLiveWeather(lat: number, lng: number): Promise<LiveWeather> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,is_day` +
    `&hourly=temperature_2m,precipitation_probability` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum` +
    `&timezone=Europe%2FIstanbul&forecast_days=7`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`)
  const j = await res.json()
  const c = j.current
  const hourly: number[] = []
  const now = new Date()
  // Bugünün 00:00'undan itibaren 24 saatlik dilimi al
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const times: string[] = j.hourly?.time ?? []
  for (let h = 0; h < 24; h++) {
    const key = `${todayStr}T${String(h).padStart(2, '0')}:00`
    const idx = times.indexOf(key)
    hourly.push(idx >= 0 ? j.hourly.temperature_2m[idx] : c.temperature_2m)
  }
  const daily = (j.daily?.time ?? []).map((d: string, i: number) => ({
    date: d,
    tempMax: j.daily.temperature_2m_max[i],
    tempMin: j.daily.temperature_2m_min[i],
    precipProbMax: j.daily.precipitation_probability_max?.[i] ?? 0,
    precipSum: j.daily.precipitation_sum?.[i] ?? 0,
  }))
  return {
    temperature: c.temperature_2m,
    feelsLike: c.apparent_temperature,
    humidity: c.relative_humidity_2m,
    windSpeed: c.wind_speed_10m,
    windDirection: c.wind_direction_10m,
    pressure: c.pressure_msl,
    precipProb: 0,
    precipNow: c.precipitation,
    weatherCode: c.weather_code,
    isDay: c.is_day,
    time: c.time,
    source: 'Open-Meteo (ECMWF ICON modeli, canlı)',
    fetchedAt: new Date().toISOString(),
    daily,
    hourlyTemp: hourly,
  }
}

export function formatRelTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('tr-TR', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul',
    })
  } catch {
    return iso
  }
}
