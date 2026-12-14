import { useEffect, useRef, useState } from 'react'
import {
  NEIGHBORHOODS, calculateRiskScore, riskLevel, generateSuggestions,
  type Neighborhood,
} from '../lib/data'

export interface ChatAction {
  label: string
  kind: 'simulator' | 'warnings' | 'compare' | 'locate'
}

interface Msg {
  from: 'user' | 'bot'
  text: string
  action?: ChatAction
  focus?: Neighborhood
}

interface Props {
  onClose: () => void
  onSelect: (n: Neighborhood) => void
  onAction: (kind: ChatAction['kind']) => void
}

const norm = (s: string) =>
  s.toLocaleLowerCase('tr-TR').replace(/[?.!,;:]/g, ' ').replace(/\s+/g, ' ').trim()

function findNeighborhood(q: string): Neighborhood | null {
  const nq = norm(q)
  // Mahalle adı önce, sonra ilçe adı (ilk eşleşen mahalle)
  for (const n of NEIGHBORHOODS) {
    if (nq.includes(norm(n.name))) return n
  }
  for (const n of NEIGHBORHOODS) {
    if (nq.includes(norm(n.districtName))) return n
  }
  return null
}

function topList(key: (n: Neighborhood) => number, count = 3): Neighborhood[] {
  return [...NEIGHBORHOODS].sort((a, b) => key(b) - key(a)).slice(0, count)
}

function fmtList(items: Neighborhood[], describe: (n: Neighborhood) => string): string {
  return items.map((n, i) => `${i + 1}) ${n.name} (${n.districtName}) — ${describe(n)}`).join('\n')
}

function answer(raw: string): Omit<Msg, 'from'> {
  const q = norm(raw)
  const has = (...words: string[]) => words.some((w) => q.includes(norm(w)))
  const target = findNeighborhood(raw)

  if (has('merhaba', 'selam', 'günaydın', 'iyi günler')) {
    return {
      text: 'Merhaba, İklim Kalkanı asistanıyım. İstanbul mahallelerinin iklim riskleri, sel ve sıcaklık durumu, çözüm önerileri ya da simülatör hakkında soru sorabilirsiniz. Örneğin: "En riskli mahalle hangisi?", "Pendik için çözüm öner", "Ağaçlandırma hangi mahallede gerekli?"',
    }
  }

  if (has('en riskli', 'en yüksek risk', 'en tehlikeli', 'riskli mahalleler')) {
    const top = topList((n) => calculateRiskScore(n))
    return {
      text: `Risk puanı en yüksek mahalleler (simülasyon verisi):\n${fmtList(top, (n) => `${calculateRiskScore(n)}/100 puan, ${riskLevel(calculateRiskScore(n))} risk`)}\nDilerseniz bir mahallenin adını yazın, detayını haritada açayım.`,
      focus: top[0],
    }
  }

  if (has('en düşük risk', 'en güvenli', 'en az risk')) {
    const top = [...NEIGHBORHOODS].sort((a, b) => calculateRiskScore(a) - calculateRiskScore(b)).slice(0, 3)
    return {
      text: `Risk puanı en düşük mahalleler (simülasyon verisi):\n${fmtList(top, (n) => `${calculateRiskScore(n)}/100 puan, ${riskLevel(calculateRiskScore(n))} risk`)}`,
      focus: top[0],
    }
  }

  if (has('sel', 'su baskını', 'taşkın', 'kanalizasyon', 'drenaj')) {
    if (target && has('öner', 'plan', 'azalt', 'çözüm', 'ne yap')) {
      const sugg = generateSuggestions(target, calculateRiskScore(target))
      const canal = sugg.find((s) => s.type === 'kanalizasyon')
      return {
        text: canal
          ? `${target.name} (${target.districtName}) için sel riski ${target.floodRisk}/100. Önerim: ${canal.description}\nDetaylı örnek planı mahalle panelinde "Örnek Planı Gör" butonuyla açabilirsiniz.`
          : `${target.name} (${target.districtName}) mahallesinde sel riski ${target.floodRisk}/100 ile ${target.floodRisk >= 45 ? 'yüksek seviyededir' : 'orta seviyededir'}. Kanalizasyon kapasitesi ve drenaj düzeni ayrıca incelenmelidir.`,
        focus: target,
      }
    }
    const top = topList((n) => n.floodRisk)
    return {
      text: `Sel riski en yüksek mahalleler (simülasyon verisi):\n${fmtList(top, (n) => `sel riski ${n.floodRisk}/100`)}\nBu mahallelerde yağmur suyu hatlarının genişletilmesi ve geçirgen yüzey uygulamaları önerilir. İsterseniz bir mahalle adı yazın.`,
      focus: top[0],
    }
  }

  if (has('sıcak', 'ısı adası', 'ısı', 'termal', 'sıcaklık')) {
    const top = topList((n) => n.heatIsland)
    return {
      text: `Isı adası etkisi en güçlü mahalleler (simülasyon verisi):\n${fmtList(top, (n) => `+${n.heatIsland} °C ısı adası, yıllık ortalama ${n.temperature} °C`)}\nBuralarda cadde ağaçlandırması ve yeşil çatı uygulamalarıyla yüzey sıcaklığı düşürülebilir.`,
      focus: top[0],
    }
  }

  if (has('ağaç', 'yeşil', 'orman', 'park', 'ağaçlandırma')) {
    const low = [...NEIGHBORHOODS].sort((a, b) => a.greenRatio - b.greenRatio).slice(0, 3)
    return {
      text: `Yeşil alan oranı en düşük mahalleler (simülasyon verisi):\n${fmtList(low, (n) => `%${n.greenRatio} yeşil alan`)}\nBu bölgelerde mikro orman (Miyawaki) yöntemi ve cadde ağaçlandırması önerilir. Etkiyi İklim Simülatörü üzerinden test edebilirsiniz.`,
      focus: low[0],
      action: { label: 'Simülatörü Aç', kind: 'simulator' },
    }
  }

  if (has('yağış', 'yağmur')) {
    const top = topList((n) => n.rainfall)
    return {
      text: `Yıllık yağışı en yüksek mahalleler (simülasyon verisi):\n${fmtList(top, (n) => `${n.rainfall} mm/yıl`)}`,
      focus: top[0],
    }
  }

  if (has('deprem', 'kentsel dönüşüm', 'bina', 'yapı')) {
    const old = [...NEIGHBORHOODS].sort((a, b) => b.buildingAgeAvg - a.buildingAgeAvg).slice(0, 3)
    return {
      text: `Ortalama bina yaşı en yüksek mahalleler (simülasyon verisi):\n${fmtList(old, (n) => `ortalama bina yaşı ${n.buildingAgeAvg} yıl`)}\nBu bölgelerde deprem ve iklim riskine karşı kentsel dönüşüm planı önerilir. Mahalle panelinden örnek plana ulaşabilirsiniz.`,
      focus: old[0],
    }
  }

  if (has('uyarı', 'erken uyarı', 'alarm')) {
    return {
      text: 'Erken uyarı panelinde canlı tahminlere dayalı sıcaklık ve yağış uyarıları ile simülasyon verisiyle hazırlanan riskli mahalle listeleri bulunur. Paneli açıyorum:',
      action: { label: 'Erken Uyarı Panelini Aç', kind: 'warnings' },
    }
  }

  if (has('simülatör', 'simülasyon nasıl', 'test et', 'dene')) {
    return {
      text: 'İklim Simülatöründe mahalle seçip ağaç sayısı, ek yeşil alan oranı, geçirgen kaldırım oranı ve yağmur bahçesi sayısını ayarlayabilirsiniz. Uygulama, yatırımın risk puanına, sıcaklığa ve sel riskine tahmini etkisini anında hesaplar. Simülatörü açıyorum:',
      action: { label: 'Simülatörü Aç', kind: 'simulator' },
    }
  }

  if (has('karşılaştır', 'kıyasla')) {
    return {
      text: 'Karşılaştırma ekranında en fazla 3 mahalleyi yan yana inceleyebilirsiniz: risk puanı, sel riski, ısı adası, yeşil alan ve diğer ölçütler tablo halinde gösterilir. Ekranı açıyorum:',
      action: { label: 'Karşılaştırma Ekranını Aç', kind: 'compare' },
    }
  }

  if (has('konum', 'neredeyim', 'yakın')) {
    return {
      text: 'Konumunuzu bulmak için sohbet penceresini kapatıp haritanın sol üstündeki mavi konuma tıklayabilirsiniz. Tarayıcı izni vermeniz gerekir.',
      action: { label: 'Konumumu Bulmaya Git', kind: 'locate' },
    }
  }

  if (has('öner', 'plan', 'çözüm', 'ne yapmal', 'ne yapıl')) {
    if (target) {
      const score = calculateRiskScore(target)
      const sugg = generateSuggestions(target, score)
      return {
        text: `${target.name} (${target.districtName}) için iklim risk puanı ${score}/100 (${riskLevel(score)} risk). Önerilerim:\n${sugg.map((s, i) => `${i + 1}) ${s.title} — ${s.description}`).join('\n')}\nHer önerinin örnek planını mahalle panelindeki "Örnek Planı Gör" butonuyla inceleyebilirsiniz.`,
        focus: target,
      }
    }
    return {
      text: 'Hangi mahalle için öneri istediğinizi yazar mısınız? Örneğin "Pendik için çözüm öner" veya "Levent için plan çıkar" gibi sorabilirsiniz.',
    }
  }

  if (target) {
    const score = calculateRiskScore(target)
    const sugg = generateSuggestions(target, score)
    return {
      text: `${target.name} (${target.districtName}) mahallesi: iklim risk puanı ${score}/100 (${riskLevel(score)} risk), sel riski ${target.floodRisk}/100, ısı adası +${target.heatIsland} °C, yeşil alan %${target.greenRatio}, yıllık ortalama sıcaklık ${target.temperature} °C, yıllık yağış ${target.rainfall} mm. Bu değerler simülasyondur. Mahalle panelini açıyorum. En öncelikli öneri: ${sugg[0].title}`,
      focus: target,
    }
  }

  if (has('tema', 'koyu', 'açık', 'beyaz', 'renk')) {
    return {
      text: 'Tema seçimi ekranın üst sağındadır: Açık (beyaz), Koyu ve Sistem seçenekleri bulunur. Varsayılan tema beyaz olarak ayarlıdır.',
    }
  }

  if (has('teşekkür', 'sağ ol', 'eyvallah')) {
    return { text: 'Rica ederim. Başka bir mahalle veya konu hakkında soru sorabilirsiniz.' }
  }

  return {
    text: 'Bunu tam anlayamadım. Şunları sorabilirsiniz:\n1) En riskli mahalle hangisi?\n2) Pendik için çözüm öner\n3) Sel riski en yüksek yerler nereler?\n4) Yeşil alan artırma önerisi ver\n5) Simülatör nasıl çalışır?\nBir mahalle adı yazarsanız detaylı analizini de açabilirim.',
  }
}

const QUICK = [
  'En riskli mahalle hangisi?',
  'Pendik için çözüm öner',
  'Sel riski en yüksek yerler',
  'Ağaçlandırma önerisi ver',
]

export default function AiChat({ onClose, onSelect, onAction }: Props) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      from: 'bot',
      text: 'Merhaba, ben İklim Kalkanı asistanıyım. Mahalle riskleri, sel ve sıcaklık durumu, çözüm önerileri veya simülatör hakkında soru sorabilirsiniz. Bir mahalle adı yazarsanız analizini haritada açabilirim.',
    },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  useEffect(() => () => { if (timerRef.current) window.clearTimeout(timerRef.current) }, [])

  const send = (text: string) => {
    const t = text.trim()
    if (!t || typing) return
    setMessages((m) => [...m, { from: 'user', text: t }])
    setInput('')
    setTyping(true)
    timerRef.current = window.setTimeout(() => {
      const reply = answer(t)
      setMessages((m) => [...m, { from: 'bot', ...reply }])
      setTyping(false)
    }, 650)
  }

  return (
    <section className="fade-in absolute right-3 bottom-[88px] z-40 w-[min(384px,calc(100vw-24px))] max-h-[calc(100%-110px)] h-[min(560px,640px)] flex flex-col rounded-3xl bg-white dark:bg-[#0a2e22] shadow-2xl border border-emerald-900/15 dark:border-white/15 overflow-hidden">
      <header className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-[#0a2e22] border-b border-emerald-900/10 dark:border-white/10 shadow-sm">
        <span className="w-9 h-9 rounded-full bg-emerald-600 text-white grid place-items-center shrink-0" aria-hidden>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
        </span>
        <div className="flex-1 min-w-0">
          <h3 className="font-black text-sm text-[#0b3d2e] dark:text-white leading-tight">İklim Asistanı</h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Sorularınızı yazın, mahalle analizini birlikte yapalım</p>
        </div>
        <button onClick={onClose} aria-label="Sohbeti kapat" className="w-8 h-8 rounded-full grid place-items-center bg-black/5 dark:bg-white/10 text-slate-600 dark:text-slate-200 hover:bg-emerald-600 hover:text-white transition shrink-0">✕</button>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto scroll-thin px-3.5 py-3 space-y-2.5 bg-emerald-50/40 dark:bg-black/20">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[86%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed whitespace-pre-line shadow-sm ${m.from === 'user' ? 'bg-emerald-600 text-white rounded-br-md' : 'bg-white dark:bg-white/10 text-slate-800 dark:text-slate-100 rounded-bl-md border border-emerald-900/10 dark:border-white/10'}`}>
              {m.text}
              {(m.focus || m.action) && (
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {m.focus && (
                    <button onClick={() => onSelect(m.focus!)} className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#0b3d2e] text-white hover:bg-emerald-700 transition">
                      {m.focus.name} Analizini Aç
                    </button>
                  )}
                  {m.action && (
                    <button onClick={() => onAction(m.action!.kind)} className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-500 transition">
                      {m.action.label}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-md bg-white dark:bg-white/10 border border-emerald-900/10 dark:border-white/10 text-[12px] text-slate-500 dark:text-slate-300">
              Yazıyor<span className="animate-pulse">…</span>
            </div>
          </div>
        )}
      </div>

      <div className="px-3 pt-2 pb-1 bg-white dark:bg-[#0a2e22] border-t border-emerald-900/10 dark:border-white/10">
        <div className="flex gap-1.5 overflow-x-auto scroll-thin pb-1.5">
          {QUICK.map((qq) => (
            <button key={qq} onClick={() => send(qq)} className="shrink-0 px-2.5 py-1.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-white/10 text-emerald-800 dark:text-emerald-100 border border-emerald-200 dark:border-white/15 hover:bg-emerald-600 hover:text-white transition whitespace-nowrap">
              {qq}
            </button>
          ))}
        </div>
        <form
          className="flex items-center gap-2 pb-2.5"
          onSubmit={(e) => { e.preventDefault(); send(input) }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Mahalle sorun veya bir şey yazın…"
            aria-label="Asistana mesaj yazın"
            className="flex-1 min-w-0 rounded-full border border-emerald-900/20 dark:border-white/20 bg-white dark:bg-white/10 px-4 py-2.5 text-sm text-slate-800 dark:text-white placeholder:text-slate-400 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30"
          />
          <button type="submit" aria-label="Gönder" className="shrink-0 w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white grid place-items-center transition shadow">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M3.4 20.4 21.85 12 3.4 3.6l-.01 6.53L14 12 3.39 13.87z" /></svg>
          </button>
        </form>
      </div>
    </section>
  )
}
