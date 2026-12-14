import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { calculateRiskScore, riskColor, type Neighborhood } from '../lib/data'

export type LayerKey = 'risk' | 'temp' | 'rain' | 'flood' | 'green' | 'heat'

export const LAYERS: { key: LayerKey; label: string; icon: string }[] = [
  { key: 'risk', label: 'İklim Risk Puanı', icon: '🛡️' },
  { key: 'temp', label: 'Sıcaklık', icon: '🌡️' },
  { key: 'rain', label: 'Yağış', icon: '🌧️' },
  { key: 'flood', label: 'Sel Riski', icon: '🌊' },
  { key: 'heat', label: 'Isı Adası', icon: '🔥' },
  { key: 'green', label: 'Yeşil Alan', icon: '🌿' },
]

function colorFor(n: Neighborhood, layer: LayerKey): string {
  const score = calculateRiskScore(n)
  switch (layer) {
    case 'risk':
      return riskColor(score)
    case 'temp':
      return n.temperature + n.heatIsland * 0.6 >= 15.5 ? '#dc2626' : n.temperature >= 14.3 ? '#f97316' : n.temperature >= 13.8 ? '#eab308' : '#22c55e'
    case 'rain':
      return n.rainfall >= 710 ? '#2563eb' : n.rainfall >= 670 ? '#0ea5e9' : n.rainfall >= 650 ? '#22d3ee' : '#84cc16'
    case 'flood':
      return n.floodRisk >= 60 ? '#dc2626' : n.floodRisk >= 45 ? '#f97316' : n.floodRisk >= 30 ? '#eab308' : '#22c55e'
    case 'heat':
      return n.heatIsland >= 4 ? '#dc2626' : n.heatIsland >= 3.2 ? '#f97316' : n.heatIsland >= 2.4 ? '#eab308' : '#22c55e'
    case 'green':
      // Yeşil alan yoğunluğu lacivert tonlarla gösterilir (koyu = yoğun yeşil)
      return n.greenRatio >= 22 ? '#16294d' : n.greenRatio >= 15 ? '#1e3a8a' : n.greenRatio >= 10 ? '#2563eb' : '#dbeafe'
  }
}

interface Props {
  neighborhoods: Neighborhood[]
  selectedId: string | null
  layer: LayerKey
  dark: boolean
  hour: number
  userPos: { lat: number; lng: number } | null
  onSelect: (n: Neighborhood) => void
  registerMap: (map: L.Map | null) => void
}

export default function MapView({ neighborhoods, selectedId, layer, dark, hour, userPos, onSelect, registerMap }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerGroupRef = useRef<L.LayerGroup | null>(null)
  const tileRef = useRef<L.TileLayer | null>(null)
  const userMarkerRef = useRef<L.CircleMarker | null>(null)
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  // Init
  useEffect(() => {
    if (!ref.current || mapRef.current) return
    const map = L.map(ref.current, { zoomControl: false, attributionControl: true }).setView([41.045, 29.01], 10)
    L.control.zoom({ position: 'bottomright' }).addTo(map)
    map.attributionControl.setPrefix(false)
    const tiles = L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      { attribution: '© OpenStreetMap katkıda bulunanlar | İKLİM KALKANI simülasyon katmanları', maxZoom: 19 },
    ).addTo(map)
    tileRef.current = tiles
    layerGroupRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    registerMap(map)
    return () => {
      map.remove()
      mapRef.current = null
      registerMap(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Tema: OSM döşemesi tek katman; koyu görünüm CSS filtresiyle (bkz. index.css .ik-dark-tiles)
  useEffect(() => {
    if (tileRef.current) tileRef.current.setUrl('https://tile.openstreetmap.org/{z}/{x}/{y}.png')
  }, [dark])

  // Markers
  useEffect(() => {
    const map = mapRef.current
    const group = layerGroupRef.current
    if (!map || !group) return
    group.clearLayers()
    for (const n of neighborhoods) {
      const score = calculateRiskScore(n)
      const color = colorFor(n, layer)
      const isSel = n.id === selectedId
      const radius = 6 + Math.min(7, score / 14)
      // glow circle (Ventusky-style soft field)
      L.circle([n.lat, n.lng], {
        radius: isSel ? 1200 : 800,
        color,
        weight: isSel ? 2 : 0,
        fillColor: color,
        fillOpacity: isSel ? 0.16 : 0.07,
      }).addTo(group)
      const m = L.circleMarker([n.lat, n.lng], {
        radius: isSel ? radius + 3 : radius,
        color: '#ffffff',
        weight: isSel ? 3 : 1.6,
        fillColor: color,
        fillOpacity: 0.92,
      }).addTo(group)
      m.bindTooltip(
        `<div style="font-weight:700;font-size:12px">${n.name}</div>
         <div style="font-size:11px;opacity:.85">${n.districtName} · Risk: <b>${score}/100</b></div>
         <div style="font-size:10px;opacity:.65">Saat ${String(hour).padStart(2, '0')}:00 · tıklayarak detay</div>`,
        { className: 'ik-tooltip', direction: 'top', offset: [0, -10] },
      )
      m.on('click', () => onSelectRef.current(n))
    }
  }, [neighborhoods, selectedId, layer, hour])

  // User location
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (userMarkerRef.current) {
      userMarkerRef.current.remove()
      userMarkerRef.current = null
    }
    if (userPos) {
      userMarkerRef.current = L.circleMarker([userPos.lat, userPos.lng], {
        radius: 9,
        color: '#fff',
        weight: 3,
        fillColor: '#2563eb',
        fillOpacity: 1,
      }).addTo(map)
      userMarkerRef.current.bindTooltip('📍 Konumunuz', { className: 'ik-tooltip', direction: 'top' })
      map.flyTo([userPos.lat, userPos.lng], Math.max(map.getZoom(), 11), { duration: 1.2 })
    }
  }, [userPos])

  return <div ref={ref} className={`absolute inset-0 z-0 ${dark ? 'ik-dark-tiles' : ''}`} aria-label="İstanbul interaktif iklim haritası" />
}
