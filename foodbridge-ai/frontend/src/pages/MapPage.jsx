// ============================================================
// FoodBridge AI - Interactive Map View (Leaflet.js)
// ============================================================
import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import { motion } from 'framer-motion'
import L from 'leaflet'
import { analyticsAPI } from '../services/api'
import Navbar from '../components/common/Navbar'
import { Link } from 'react-router-dom'
import { Package, Users, Filter, Layers } from 'lucide-react'
import toast from 'react-hot-toast'

// Fix Leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Custom colored icons
const createIcon = (color, emoji) => L.divIcon({
  html: `<div style="
    background:${color};
    width:36px;height:36px;border-radius:50% 50% 50% 0;
    transform:rotate(-45deg);border:3px solid white;
    display:flex;align-items:center;justify-content:center;
    box-shadow:0 4px 12px rgba(0,0,0,0.4)
  "><span style="transform:rotate(45deg);font-size:14px">${emoji}</span></div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
  className: '',
})

const DONATION_ICONS = {
  low:     createIcon('#10b981', '🌿'),
  medium:  createIcon('#f59e0b', '⚠️'),
  high:    createIcon('#ef4444', '🚨'),
  unknown: createIcon('#6b7280', '📦'),
}
const NGO_ICON = createIcon('#3b82f6', '🤝')

const RISK_COLORS = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' }

export default function MapPage() {
  const [mapData, setMapData] = useState(null)
  const [filter, setFilter] = useState('all')
  const [showNGOs, setShowNGOs] = useState(true)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsAPI.mapData()
      .then(r => setMapData(r.data))
      .catch(() => toast.error('Failed to load map data'))
      .finally(() => setLoading(false))
  }, [])

  const donations = mapData?.donations?.filter(d =>
    filter === 'all' || d.risk_level === filter
  ) || []
  const ngos = mapData?.ngos || []

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <div className="page-container pt-24">
        <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Live Donation Map</h1>
            <p className="text-gray-400 mt-1">
              {donations.length} active donations · {ngos.length} NGOs
            </p>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="glass rounded-xl p-1 flex">
              {['all', 'low', 'medium', 'high'].map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
                    ${filter === f ? 'bg-primary-500 text-white' : 'text-gray-400 hover:text-white'}`}>
                  {f === 'all' ? '🗺️ All' : f === 'low' ? '🟢 Low' : f === 'medium' ? '🟡 Medium' : '🔴 High'}
                </button>
              ))}
            </div>
            <button onClick={() => setShowNGOs(!showNGOs)}
              className={`glass px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all
                ${showNGOs ? 'text-blue-400 border border-blue-500/30' : 'text-gray-400'}`}>
              <Users className="w-3 h-3" /> {showNGOs ? 'Hide NGOs' : 'Show NGOs'}
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex gap-4 mb-4 flex-wrap text-xs text-gray-400">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-500" /> Low Risk</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-yellow-500" /> Medium Risk</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-500" /> High Risk</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-500" /> NGO / Food Bank</span>
        </div>

        {/* Map */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl overflow-hidden"
          style={{ height: '65vh' }}
        >
          {loading ? (
            <div className="h-full glass flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <MapContainer
              center={[20.5937, 78.9629]}
              zoom={5}
              style={{ height: '100%', width: '100%' }}
              className="z-10"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='© <a href="https://openstreetmap.org">OpenStreetMap</a>'
              />

              {/* Donation markers */}
              {donations.map(d => (
                <Marker
                  key={`d-${d.id}`}
                  position={[d.lat, d.lng]}
                  icon={DONATION_ICONS[d.risk_level] || DONATION_ICONS.unknown}
                >
                  {/* Risk radius circle */}
                  <Circle
                    center={[d.lat, d.lng]}
                    radius={1500}
                    color={RISK_COLORS[d.risk_level] || '#6b7280'}
                    fillOpacity={0.06}
                    weight={1}
                  />
                  <Popup>
                    <div style={{ minWidth: 180, fontFamily: 'Inter, sans-serif' }}>
                      <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{d.food_name}</p>
                      <p style={{ color: '#6b7280', fontSize: 12 }}>📦 {d.quantity_kg} kg</p>
                      <p style={{ color: '#6b7280', fontSize: 12 }}>
                        Status: <b style={{ color: '#10b981' }}>{d.status}</b>
                      </p>
                      <p style={{ color: '#6b7280', fontSize: 12 }}>
                        Risk: <b style={{
                          color: d.risk_level === 'low' ? '#10b981' :
                            d.risk_level === 'medium' ? '#f59e0b' : '#ef4444'
                        }}>{d.risk_level}</b>
                      </p>
                      <a href={`/track/${d.id}`}
                        style={{ color: '#10b981', fontSize: 12, display: 'block', marginTop: 6 }}>
                        View tracking →
                      </a>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* NGO markers */}
              {showNGOs && ngos.map(n => (
                <Marker
                  key={`n-${n.id}`}
                  position={[n.lat, n.lng]}
                  icon={NGO_ICON}
                >
                  <Popup>
                    <div style={{ minWidth: 160, fontFamily: 'Inter, sans-serif' }}>
                      <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{n.name}</p>
                      <p style={{ color: '#6b7280', fontSize: 12 }}>🤝 Food Bank / NGO</p>
                      <p style={{ color: '#6b7280', fontSize: 12 }}>📍 {n.city}</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          )}
        </motion.div>

        {/* Map Stats */}
        <div className="grid grid-cols-3 gap-4 mt-4">
          {[
            { label: 'Active Donations', value: donations.length, color: 'text-primary-400' },
            { label: 'High Risk (Urgent)', value: donations.filter(d => d.risk_level === 'high').length, color: 'text-red-400' },
            { label: 'Partner NGOs', value: ngos.length, color: 'text-blue-400' },
          ].map(s => (
            <div key={s.label} className="glass-card text-center py-3">
              <div className={`text-2xl font-bold font-display ${s.color}`}>{s.value}</div>
              <div className="text-xs text-gray-400 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
