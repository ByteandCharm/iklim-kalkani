# 🛡️ İKLİM KALKANI — İstanbul İklim Risk Haritası

COP 31 temalı lise hackathon projesi: İstanbul mahallelerinin iklim değişikliğine karşı
risklerini (sel, aşırı sıcaklık, ısı adası, yeşil alan açığı) 0–100 puanıyla gösteren,
Ventusky tarzı interaktif harita uygulaması.

## 🚀 Çalıştırma

### Frontend (asıl uygulama — jüri demosu için yeterli)
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```
> macOS'ta node PATH'te değilse: `export PATH="/opt/homebrew/bin:$PATH"`

### Backend (FastAPI — isteğe bağlı API servisi)
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8000   # http://localhost:8000  (doküman: /docs)
```

### Production build
```bash
cd frontend && npm run build   # dist/ klasörü oluşur
```

## ✨ Özellikler — tüm butonlar işlevsel

| Özellik | Açıklama |
|---|---|
| 🗺️ **İnteraktif harita** | Leaflet + CARTO. 30 mahalle; katmanlar: Risk / Sıcaklık / Yağış / Sel / Isı Adası / Yeşil Alan. Ventusky tarzı degrade lejant |
| 📍 **Mahalle detayı** | Risk puanı halkası, 12 aylık sıcaklık/yağış grafiği, risk ölçüt çubukları, rakım/koordinat |
| 🌡️ **Canlı hava (GERÇEK)** | Seçilen mahalle için Open-Meteo (ECMWF) anlık + 7 günlük tahmin; kaynak & saat panelde gösterilir |
| 🤖 **AI çözüm önerileri** | Ris​ke göre kanalizasyon, kentsel dönüşüm, ağaçlandırma, mikro orman planları; şema + adım adım örnek plan |
| 🚨 **Erken uyarı paneli** | Canlı tahmin tabanlı sıcak/yağış uyarıları + simülasyonla en riskli mahalle listeleri (tıklanabilir) |
| ⚖️ **Karşılaştırma** | En fazla 3 mahalle; risk çubukları + detaylı tablo |
| 🌱 **İklim simülatörü** | Ağaç sayısı, yeşil alan %, geçirgen kaldırım, yağmur bahçesi kaydırıcıları → tahmini risk/ısın/sel etkisi |
| ⏰ **Zaman çubuğu** | Ventusky tarzı saat kaydırıcı + oynat/duraklat; simülasyon sıcaklığı saate göre değişir |
| 📍 **Konumum** | Tarayıcı konumu → en yakın mahalle + canlı hava |
| ⭐ **Favoriler + rapor** | Yıldızla kaydet (localStorage), mahalle raporunu `.txt` indir |
| 🌗 **Tema** | Açık / Koyu / Sistem — tercihe göre otomatik |

## ⚠️ Veri şeffaflığı (sahte veri asla gerçek gibi sunulmaz)

- **GERÇEK:** Anlık ve 7 günlük hava durumu — Open-Meteo API (ECMWF ICON modeli), ölçüm saatiyle.
- **SİMÜLASYON:** Mahalle risk puanları ve iklim ölçütleri eğitim amaçlıdır. Formül:
  `%35 sel riski + %25 ısı adası + %20 yeşil açığı + %10 bina yaşı + %10 nüfus yoğunluğu`
- Her panelde ve "ℹ️ Veriler" ekranında bu ayrım açıkça belirtilir.

## 🎤 Jüri demo akışı (2 dakika)

1. Haritayı aç → katman değiştir (Risk → Sel) renklerin değiştiğini göster.
2. **Pendik Merkez** veya **Kâğıthane Mecidiye**'ye tıkla → yüksek risk + kanalizasyon planı butonu.
3. "Örnek Planı Gör" → şema ve adımlar; sonra "Simülatörde test et".
4. Simülatörde ağaç sayısını 5000'e çek → riskin düştüğünü göster.
5. 🚨 Erken Uyarı → canlı tahminlere dayalı uyarılar.
6. 📍 Konum butonu → kendi semtinin analizini göster.

## 🛠️ Teknoloji
React + TypeScript + Tailwind CSS v4 + Vite (frontend) · Leaflet (harita) ·
FastAPI + Uvicorn (backend) · Open-Meteo (canlı hava, anahtarsız, ücretsiz)

## 👥 Ekip

| Üye | Rolü |
|---|---|
| **Ömür Cem** | Site görünüşü: renkler, butonlar, telefon uyumu, grafikler |
| **Muhammet Can** | Harita ve gerçek veriler; kaynak ve tarih bilgisi |
| **Efe ali** | Puan hesabı, uyarılar, simülatör ve yapay zekâ önerileri; sunumu hazırladı |

## 🌐 Canlı site
https://byteandcharm.github.io/iklim-kalkani/ — `main` dalına her push'ta GitHub Actions
frontend'i derleyip Pages'e yayınlar (`.github/workflows/pages.yml`).
