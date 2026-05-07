// ============================================================
// FoodBridge AI - NGO Dashboard
// ============================================================
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ngoAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/common/Navbar'
import { Link } from 'react-router-dom'
import {
  MapPin, Package, Clock, CheckCircle, Truck,
  AlertTriangle, Star, Activity, ChevronRight
} from 'lucide-react'
import toast from 'react-hot-toast'

const RISK_COLORS = { low: 'badge-green', medium: 'badge-yellow', high: 'badge-red' }

export default function NGODashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [accepting, setAccepting] = useState(null)

  const fetchData = () => {
    ngoAPI.dashboard()
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [])

  const handleAccept = async (donationId) => {
    setAccepting(donationId)
    try {
      const res = await ngoAPI.requestPickup(donationId)
      toast.success(`Pickup accepted! Distance: ${res.data.distance_km?.toFixed(1)} km`)
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not accept pickup')
    } finally {
      setAccepting(null)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const nearby = data?.nearby_donations || []
  const myRequests = data?.my_requests || []

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <div className="page-container pt-24">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">
              NGO Dashboard
            </h1>
            <p className="text-gray-400 mt-1">
              {user?.organization_name} · {user?.city}
            </p>
          </div>
          <Link to="/map" className="btn-primary flex items-center gap-2">
            <MapPin className="w-4 h-4" /> Live Map
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: CheckCircle, label: 'Total Pickups', value: data?.total_pickups || 0, color: 'text-green-400', bg: 'bg-green-500/10' },
            { icon: Package, label: 'Nearby Donations', value: nearby.length, color: 'text-primary-400', bg: 'bg-primary-500/10' },
            { icon: Activity, label: 'Current Workload', value: data?.current_workload || 0, color: 'text-accent-400', bg: 'bg-accent-500/10' },
            { icon: Star, label: 'Capacity/Day', value: data?.capacity_per_day || 100, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }} className="glass-card">
              <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div className="text-2xl font-bold font-display text-white">{s.value}</div>
              <div className="text-xs text-gray-400 mt-1">{s.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Available Donations Nearby */}
          <div className="glass-card">
            <h2 className="section-title">Available Nearby Food</h2>
            {nearby.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Package className="w-10 h-10 mx-auto mb-2 text-gray-600" />
                No available donations in {user?.city} right now.
              </div>
            ) : (
              <div className="space-y-3">
                {nearby.map((d, i) => (
                  <motion.div key={d.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="p-4 rounded-2xl bg-dark-700/40 border border-white/5 hover:border-primary-500/20 transition-all">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-white">{d.food_name}</span>
                          {d.risk_level && (
                            <span className={RISK_COLORS[d.risk_level] || 'badge-gray'}>
                              {d.risk_level} risk
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-400 mt-1.5 space-y-1">
                          <p className="flex items-center gap-1">
                            <Package className="w-3 h-3" /> {d.quantity_kg} kg
                          </p>
                          <p className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> {d.pickup_address?.substring(0, 40)}
                          </p>
                          {d.safe_hours_remaining !== null && (
                            <p className={`flex items-center gap-1 ${d.safe_hours_remaining < 2 ? 'text-red-400' : ''}`}>
                              <Clock className="w-3 h-3" />
                              {d.safe_hours_remaining?.toFixed(1)}h safe window remaining
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => handleAccept(d.id)}
                          disabled={accepting === d.id}
                          className="btn-primary py-2 px-3 text-xs flex items-center gap-1"
                        >
                          {accepting === d.id
                            ? <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            : <><Truck className="w-3 h-3" /> Accept</>
                          }
                        </button>
                        <Link to={`/track/${d.id}`} className="btn-secondary py-2 px-3 text-xs text-center">
                          Track
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* My Pickup Requests */}
          <div className="glass-card">
            <h2 className="section-title">My Active Pickups</h2>
            {myRequests.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Truck className="w-10 h-10 mx-auto mb-2 text-gray-600" />
                No active pickup requests.
              </div>
            ) : (
              <div className="space-y-3">
                {myRequests.map((r, i) => (
                  <motion.div key={r.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="p-4 rounded-2xl bg-dark-700/40 border border-white/5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-white">Request #{r.id}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          Donation #{r.donation_id} · Score: {r.match_score?.toFixed(0)}%
                        </p>
                        {r.distance_km && (
                          <p className="text-xs text-gray-400">
                            Distance: {r.distance_km?.toFixed(1)} km
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={`badge ${r.status === 'completed' ? 'badge-green' : 'badge-blue'}`}>
                          {r.status}
                        </span>
                        <Link to={`/track/${r.donation_id}`}
                          className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
                          View <ChevronRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
