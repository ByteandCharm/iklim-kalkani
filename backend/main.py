from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import math
import random
from datetime import datetime, timedelta

app = FastAPI(title="İklim Kalkanı API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Istanbul approximate bounds
ISTANBUL_BOUNDS = {
    "north": 41.35,
    "south": 40.80,
    "west": 28.70,
    "east": 29.45,
}

# Istanbul districts (ilçeler) and their neighborhoods (mahalleler)
# Simülasyon verisi - gerçek iklim verisi DEĞİLDİR
ISTANBUL_DISTRICTS = {
    "beylikduzu": {"name": "Beylikdüzü", "center": [41.0068, 28.6628]},
    "bakirkoy": {"name": "Bakırköy", "center": [40.9769, 28.8696]},
    "besiktas": {"name": "Beşiktaş", "center": [41.0437, 29.0090]},
    "kadikoy": {"name": "Kadıköy", "center": [40.9833, 29.0264]},
    "uskudar": {"name": "Üsküdar", "center": [41.0168, 29.0194]},
    "sariyer": {"name": "Sarıyer", "center": [41.1769, 29.0339]},
    "sisli": {"name": "Şişli", "center": [41.0631, 28.9891]},
    "fatih": {"name": "Fatih", "center": [41.0106, 28.9597]},
    "maltepe": {"name": "Maltepe", "center": [40.9232, 29.1193]},
    "pendik": {"name": "Pendik", "center": [40.8875, 29.2288]},
}

# Neighborhoods per district with simulated climate data
NEIGHBORHOODS = [
    {
        "id": "bd-001",
        "name": "Barbaros Mahallesi",
        "district": "beylikduzu",
        "lat": 41.0075,
        "lng": 28.6635,
        "temperature": 14.2,
        "rainfall": 650,
        "flood_risk": 30,
        "green_space_ratio": 18,
        "heat_island_index": 3.1,
        "population_density": 8500,
        "building_age_avg": 12,
    },
    {
        "id": "bd-002",
        "name": "Güneşli Mahallesi",
        "district": "beylikduzu",
        "lat": 41.0032,
        "lng": 28.6721,
        "temperature": 14.8,
        "rainfall": 630,
        "flood_risk": 25,
        "green_space_ratio": 22,
        "heat_island_index": 2.8,
        "population_density": 7200,
        "building_age_avg": 10,
    },
    {
        "id": "bk-001",
        "name": "Yeşilköy Merkez",
        "district": "bakirkoy",
        "lat": 40.9708,
        "lng": 28.8194,
        "temperature": 13.9,
        "rainfall": 680,
        "flood_risk": 45,
        "green_space_ratio": 15,
        "heat_island_index": 3.5,
        "population_density": 6100,
        "building_age_avg": 25,
    },
    {
        "id": "bk-002",
        "name": "Ataköy 100.Yıl",
        "district": "bakirkoy",
        "lat": 40.9730,
        "lng": 28.8600,
        "temperature": 14.4,
        "rainfall": 640,
        "flood_risk": 35,
        "green_space_ratio": 20,
        "heat_island_index": 3.0,
        "population_density": 9400,
        "building_age_avg": 18,
    },
    {
        "id": "bt-001",
        "name": "Etiler",
        "district": "besiktas",
        "lat": 41.0714,
        "lng": 29.0394,
        "temperature": 13.5,
        "rainfall": 720,
        "flood_risk": 55,
        "green_space_ratio": 12,
        "heat_island_index": 4.2,
        "population_density": 11200,
        "building_age_avg": 30,
    },
    {
        "id": "bt-002",
        "name": "Levent",
        "district": "besiktas",
        "lat": 41.0760,
        "lng": 29.0130,
        "temperature": 14.1,
        "rainfall": 700,
        "flood_risk": 50,
        "green_space_ratio": 8,
        "heat_island_index": 4.8,
        "population_density": 13500,
        "building_age_avg": 22,
    },
    {
        "id": "kk-001",
        "name": "Caddebostan",
        "district": "kadikoy",
        "lat": 40.9598,
        "lng": 29.0802,
        "temperature": 14.0,
        "rainfall": 710,
        "flood_risk": 60,
        "green_space_ratio": 25,
        "heat_island_index": 2.5,
        "population_density": 8900,
        "building_age_avg": 28,
    },
    {
        "id": "kk-002",
        "name": "Feneryolu",
        "district": "kadikoy",
        "lat": 40.9690,
        "lng": 29.0550,
        "temperature": 14.3,
        "rainfall": 690,
        "flood_risk": 58,
        "green_space_ratio": 14,
        "heat_island_index": 3.2,
        "population_density": 10200,
        "building_age_avg": 24,
    },
    {
        "id": "us-001",
        "name": "Acıbadem",
        "district": "uskudar",
        "lat": 40.9940,
        "lng": 29.0600,
        "temperature": 14.2,
        "rainfall": 705,
        "flood_risk": 42,
        "green_space_ratio": 16,
        "heat_island_index": 3.4,
        "population_density": 9100,
        "building_age_avg": 20,
    },
    {
        "id": "us-002",
        "name": "Üsküdar Merkez",
        "district": "uskudar",
        "lat": 41.0168,
        "lng": 29.0194,
        "temperature": 13.8,
        "rainfall": 720,
        "flood_risk": 48,
        "green_space_ratio": 10,
        "heat_island_index": 3.9,
        "population_density": 11800,
        "building_age_avg": 35,
    },
    {
        "id": "sr-001",
        "name": "Emirgan",
        "district": "sariyer",
        "lat": 41.1069,
        "lng": 29.0472,
        "temperature": 13.2,
        "rainfall": 750,
        "flood_risk": 20,
        "green_space_ratio": 35,
        "heat_island_index": 1.8,
        "population_density": 4200,
        "building_age_avg": 45,
    },
    {
        "id": "sl-001",
        "name": "Nişantaşı",
        "district": "sisli",
        "lat": 41.0475,
        "lng": 29.0087,
        "temperature": 14.6,
        "rainfall": 690,
        "flood_risk": 38,
        "green_space_ratio": 6,
        "heat_island_index": 5.2,
        "population_density": 15000,
        "building_age_avg": 40,
    },
    {
        "id": "ft-001",
        "name": "Sultanahmet",
        "district": "fatih",
        "lat": 41.0061,
        "lng": 28.9772,
        "temperature": 14.0,
        "rainfall": 670,
        "flood_risk": 44,
        "green_space_ratio": 5,
        "heat_island_index": 4.5,
        "population_density": 14000,
        "building_age_avg": 60,
    },
    {
        "id": "ml-001",
        "name": "Başaklı Mahalle",
        "district": "maltepe",
        "lat": 40.9232,
        "lng": 29.1193,
        "temperature": 14.5,
        "rainfall": 660,
        "flood_risk": 70,
        "green_space_ratio": 12,
        "heat_island_index": 3.8,
        "population_density": 7800,
        "building_age_avg": 15,
    },
    {
        "id": "pd-001",
        "name": "Pendik Merkez",
        "district": "pendik",
        "lat": 40.8875,
        "lng": 29.2288,
        "temperature": 14.7,
        "rainfall": 650,
        "flood_risk": 75,
        "green_space_ratio": 10,
        "heat_island_index": 3.6,
        "population_density": 6500,
        "building_age_avg": 18,
    },
]


def calculate_risk_score(n: Dict[str, Any]) -> int:
    """0-100 arası iklim risk puanı hesapla."""
    # Ağırlıklar: sel riski %35, ısı lokalizasyonu %25, yeşil oranı (ters) %20, bina yaşı %10, nüfus yoğunluğu %10
    flood = n["flood_risk"]
    heat = min(n["heat_island_index"] / 5.0 * 100, 100)
    green = 100 - min(n["green_space_ratio"] / 40.0 * 100, 100)
    building = min(n["building_age_avg"] / 80.0 * 100, 100)
    density = min(n["population_density"] / 20000.0 * 100, 100)

    score = int(
        0.35 * flood
        + 0.25 * heat
        + 0.20 * green
        + 0.10 * building
        + 0.10 * density
    )
    return max(0, min(100, score))


def risk_level(score: int) -> str:
    if score >= 65:
        return "yüksek"
    if score >= 35:
        return "orta"
    return "düşük"


def risk_color(score: int) -> str:
    if score >= 65:
        return "#dc2626"  # kırmızı
    if score >= 35:
        return "#ea580c"  # turuncu
    return "#10b981"  # yeşil


# Veri kaynağı bilgisi
DATA_SOURCE = {
    "type": "simülasyon",
    "description": "Bu veriler eğitim amaçlı simüle edilmiştir. Gerçek iklim istasyonu verileriyle değiştirilebilir.",
    "generated_at": datetime.utcnow().isoformat() + "Z",
    "note": "Gerçek veriler (MGM, İSKİ, İstanbul Büyükşehir Belediyesi) entegre edildiğinde bu not kaldırılacak ve kaynaklar gösterilecektir.",
}


@app.get("/")
def root():
    return {
        "message": "İklim Kalkanı API - İstanbul İklim Risk Analizi",
        "version": "1.0.0",
        "data_source": DATA_SOURCE,
    }


@app.get("/api/neighborhoods")
def get_neighborhoods():
    """Tüm mahalleleri risk puanıyla birlikte döndür."""
    result = []
    for n in NEIGHBORHOODS:
        score = calculate_risk_score(n)
        result.append({
            **n,
            "risk_score": score,
            "risk_level": risk_level(score),
            "risk_color": risk_color(score),
        })
    return {
        "neighborhoods": result,
        "source": DATA_SOURCE,
        "count": len(result),
    }


@app.get("/api/neighborhoods/{neighborhood_id}")
def get_neighborhood(neighborhood_id: str):
    """Belirli bir mahallenin detaylı analizi."""
    for n in NEIGHBORHOODS:
        if n["id"] == neighborhood_id:
            score = calculate_risk_score(n)
            return {
                **n,
                "risk_score": score,
                "risk_level": risk_level(score),
                "risk_color": risk_color(score),
                "source": DATA_SOURCE,
                "ai_suggestions": generate_ai_suggestions(n, score),
            }
    raise HTTPException(status_code=404, detail="Mahalle bulunamadı")


def generate_ai_suggestions(n: Dict[str, Any], score: int) -> List[Dict[str, Any]]:
    """AI destekli çözüm önerileri üret."""
    suggestions = []

    if n["flood_risk"] >= 50:
        suggestions.append({
            "title": "Sel Riski Azaltma - Kanalizasyon Sistemi",
            "type": "infra",
            "description": "Mahallede sel riski yüksek. Yağmur suyu hatlarının genişletilmesi ve drenaj sisteminin güçlendirilmesi önerilir.",
            "plan_type": "kanalizasyon",
            "icon": "💧",
            "priority": "kritik",
        })
    if n["heat_island_index"] >= 3.5:
        suggestions.append({
            "title": "Isı Adası Etkisi - Ağaçlandırma",
            "type": "green",
            "description": "Isı adası etkisi yüksek. Cadde kenarlarına gölgeleyici ağaç dikilmesi ve yeşil çatı uygulamaları önerilir.",
            "plan_type": "yesil_alan",
            "icon": "🌳",
            "priority": "yüksek",
        })
    if n["green_space_ratio"] < 15:
        suggestions.append({
            "title": "Yeşil Oranı Artırma",
            "type": "green",
            "description": "Yeşil alan oranı düşük. Boş arsalarda mikro orman (Miyawaki) yöntemiyle ağaçlandırma önerilir.",
            "plan_type": "mikro_orman",
            "icon": "🌲",
            "priority": "orta",
        })
    if score >= 65:
        suggestions.append({
            "title": "Kentsel Dönüşüm Planı",
            "type": "urban",
            "description": "Risk skoru yüksek. Bina yaş ortalaması yüksek olan bölgelerde deprem ve iklim riskli binaların kentsel dönüşümüne yönelik plan önerilir.",
            "plan_type": "kentsel_donusum",
            "icon": "🏗️",
            "priority": "kritik",
        })

    return suggestions


@app.get("/api/early-warning")
def get_early_warning():
    """Aşırı sıcaklık ve yağış için erken uyarı paneli."""
    return {
        "heat_warning": {
            "active": True,
            "level": "sarı",
            "message": "İstanbul genelinde aşırı sıcaklık uyarısı aktif. Yoğun nüfuslu mahallelerde ısı stresi riski bulunmaktadır.",
            "max_temp_expected": 38.5,
            "issued_at": (datetime.utcnow() + timedelta(hours=1)).isoformat() + "Z",
            "source": DATA_SOURCE,
        },
        "rainfall_warning": {
            "active": True,
            "level": "yeşil",
            "message": "Yoğun yağış uyarısı. Beylikdüzü ve Bakırköy kıyı mahallelerinde sel riski artabilir.",
            "expected_rainfall_mm": 45,
            "issued_at": (datetime.utcnow() + timedelta(hours=2)).isoformat() + "Z",
            "source": DATA_SOURCE,
        },
    }


@app.get("/api/climate-simulator")
def climate_simulator(
    neighborhood_id: str,
    tree_count: int = Query(default=0, ge=0),
    green_space_percent: float = Query(default=0.0, ge=0, le=100),
):
    """Ağaçlandırma/yeşil alan yatırımının etkisini simüle et."""
    base = None
    for n in NEIGHBORHOODS:
        if n["id"] == neighborhood_id:
            base = n
            break
    if not base:
        raise HTTPException(status_code=404, detail="Mahalle bulunamadı")

    base_score = calculate_risk_score(base)
    # Simülasyon (frontend ile aynı formül): ağaç etkisi tavanlı tutulur
    reduction = min(tree_count * 0.012, 18) + green_space_percent * 0.55
    new_score = max(0, base_score - int(reduction))

    return {
        "neighborhood": base["name"],
        "base_score": base_score,
        "base_level": risk_level(base_score),
        "simulated_score": new_score,
        "simulated_level": risk_level(new_score),
        "improvement": base_score - new_score,
        "tree_count": tree_count,
        "green_space_percent": green_space_percent,
        "note": "Bu bir simülasyondur. Gerçek etki yerel koşullara bağlıdır.",
        "source": DATA_SOURCE,
    }


@app.get("/api/compare")
def compare_neighborhoods(ids: str = Query(...)):
    """Birden fazla mahalle karşılaştırma."""
    id_list = [x.strip() for x in ids.split(",") if x.strip()]
    result = []
    for nid in id_list:
        for n in NEIGHBORHOODS:
            if n["id"] == nid:
                score = calculate_risk_score(n)
                result.append({
                    "id": n["id"],
                    "name": n["name"],
                    "district": n["district"],
                    "risk_score": score,
                    "risk_level": risk_level(score),
                    "risk_color": risk_color(score),
                    "temperature": n["temperature"],
                    "flood_risk": n["flood_risk"],
                    "green_space_ratio": n["green_space_ratio"],
                })
                break
    return {"comparison": result, "source": DATA_SOURCE}


@app.get("/api/location-data")
def location_data(lat: float, lng: float):
    """Kullanıcı konumuna göre en yakın mahalle verisi."""
    nearest = None
    min_dist = float("inf")
    for n in NEIGHBORHOODS:
        d = math.sqrt((n["lat"] - lat) ** 2 + (n["lng"] - lng) ** 2)
        if d < min_dist:
            min_dist = d
            nearest = n
    if not nearest:
        raise HTTPException(status_code=404, detail="Veri bulunamadı")
    score = calculate_risk_score(nearest)
    return {
        **nearest,
        "risk_score": score,
        "risk_level": risk_level(score),
        "risk_color": risk_color(score),
        "distance_km": round(min_dist * 111, 2),
        "source": DATA_SOURCE,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
