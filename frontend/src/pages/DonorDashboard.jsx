// ============================================================
// FoodBridge AI - Donor Dashboard
// ============================================================
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { donationsAPI, analyticsAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/common/Navbar'
import {
  Plus, Package, CheckCircle, Clock, AlertTriangle,
  TrendingUp, Leaf, Users, ChevronRight, MapPin
} from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS_BADGE = {
  pending:   'badge-yellow',
  matched:   'badge-blue',
  accepted:  'badge-blue',
  picked_up: 'badge-blue',
  delivered: 'badge-green',
  expired:   'badge-gray',
  cancelled: 'badge-red',
}

const RISK_BADGE = {
  low: 'badge-green',
  medium: 'badge-yellow',
  high: 'badge-red',
}

export default function DonorDashboard() {
  const { user } = useAuth()
  const [donations, setDonations] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      donationsAPI.list({ limit: 20 }),
      analyticsAPI.summary(),
    ]).then(([dRes, aRes]) => {
      setDonations(dRes.data)
      setSummary(aRes.data)
    }).catch(() => toast.error('Failed to load dashboard')).finally(() => setLoading(false))
  }, [])

  // Donor-level stats
  const myTotal = donations.length
  const myDelivered = donations.filter(d => d.status === 'delivered').length
  const myKg = donations.reduce((s, d) => s + d.quantity_kg, 0)
  const myPeople = donations.reduce((s, d) => s + (d.serves_people || 0), 0)

  const STATS = [
    { icon: Package, label: 'Total Donations', value: myTotal, color: 'text-primary-400', bg: 'bg-primary-500/10' },
    { icon: CheckCircle, label: 'Delivered', value: myDelivered, color: 'text-green-400', bg: 'bg-green-500/10' },
    { icon: Leaf, label: 'Food Donated (kg)', value: myKg.toFixed(1), color: 'text-teal-400', bg: 'bg-teal-500/10' },
    { icon: Users, label: 'People Fed', value: myPeople, color: 'text-accent-400', bg: 'bg-accent-500/10' },
  ]

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <div className="page-container pt-24">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">
              Good day, {user?.full_name?.split(' ')[0]} 👋
            </h1>
            <p className="text-gray-400 mt-1">
              {user?.organization_name || user?.organization_type} · {user?.city}
            </p>
          </div>
          <Link to="/add-food" className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" /> Donate Food
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-card"
            >
              <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div className="text-2xl font-bold font-display text-white">{s.value}</div>
              <div className="text-xs text-gray-400 mt-1">{s.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Recent Donations */}
        <div className="glass-card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title mb-0">My Donations</h2>
            <Link to="/map" className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1">
              View on Map <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {donations.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No donations yet.</p>
              <Link to="/add-food" className="btn-primary inline-flex mt-4 items-center gap-2">
                <Plus className="w-4 h-4" /> Add your first donation
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {donations.map((d, i) => (
                <motion.div
                  key={d.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-dark-700/40
                             hover:bg-dark-700/60 transition-all border border-white/5 group"
                >
                  {/* Food image or icon */}
                  <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    {d.image_url
                      ? <img src={d.image_url} alt={d.food_name} className="w-12 h-12 rounded-xl object-cover" />
                      : <span className="text-xl">{d.is_veg ? '🥗' : '🍗'}</span>
                    }
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-white">{d.food_name}</span>
                      <span className={STATUS_BADGE[d.status] || 'badge-gray'}>{d.status}</span>
                      {d.risk_level && (
                        <span className={RISK_BADGE[d.risk_level] || 'badge-gray'}>
                          {d.risk_level} risk
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      <span>{d.quantity_kg} kg</span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {d.city || d.pickup_address?.substring(0, 20)}
                      </span>
                      {d.safe_hours_remaining !== null && (
                        <>
                          <span>·</span>
                          <span className={d.safe_hours_remaining < 2 ? 'text-red-400' : 'text-gray-400'}>
                            {d.safe_hours_remaining?.toFixed(1)}h remaining
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <Link to={`/track/${d.id}`}
                    className="btn-secondary py-1.5 px-3 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                    Track
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Platform stats */}
        {summary && (
          <div className="mt-6 glass-card">
            <h2 className="section-title">Platform Impact</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Food Saved', value: `${summary.total_food_kg?.toFixed(0)} kg`, icon: '🌾' },
                { label: 'People Fed', value: summary.total_people_fed?.toLocaleString(), icon: '🍽️' },
                { label: 'CO₂ Saved', value: `${summary.total_carbon_saved?.toFixed(0)} kg`, icon: '🌱' },
                { label: 'Active NGOs', value: summary.active_ngos, icon: '🤝' },
              ].map(s => (
                <div key={s.label} className="text-center p-4 rounded-2xl bg-dark-700/30">
                  <div className="text-2xl mb-2">{s.icon}</div>
                  <div className="font-bold text-white text-xl font-display">{s.value}</div>
                  <div className="text-xs text-gray-400 mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
