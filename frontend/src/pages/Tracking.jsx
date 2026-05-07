// ============================================================
// FoodBridge AI - Real-time Donation Tracking Page
// ============================================================
import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { donationsAPI } from '../services/api'
import Navbar from '../components/common/Navbar'
import {
  CheckCircle, Clock, Package, Truck, Star, AlertTriangle,
  MapPin, RefreshCw, QrCode, Download, ArrowLeft
} from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS_STEPS = [
  { key: 'created',   label: 'Listed',       icon: Package },
  { key: 'matched',   label: 'Matched',      icon: Star },
  { key: 'accepted',  label: 'Accepted',     icon: CheckCircle },
  { key: 'picked_up', label: 'Picked Up',    icon: Truck },
  { key: 'delivered', label: 'Delivered',    icon: CheckCircle },
]

function StatusTimeline({ timeline, currentStatus }) {
  const stepKeys = STATUS_STEPS.map(s => s.key)
  const currentIdx = stepKeys.indexOf(currentStatus)

  return (
    <div className="relative">
      {STATUS_STEPS.map((step, i) => {
        const isCompleted = i <= currentIdx
        const isCurrent = STATUS_STEPS[currentIdx]?.key === step.key
        const logEntry = timeline?.find(t =>
          t.status === step.key || (step.key === 'created' && t.status === 'created')
        )

        return (
          <div key={step.key} className="flex gap-4 pb-6 relative">
            {/* Line */}
            {i < STATUS_STEPS.length - 1 && (
              <div className={`absolute left-4 top-8 w-0.5 h-full -translate-x-1/2 transition-all duration-500
                ${isCompleted ? 'bg-primary-500' : 'bg-white/10'}`} />
            )}

            {/* Dot */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all duration-500
              ${isCompleted ? 'bg-primary-500 shadow-lg shadow-primary-500/30' :
                'bg-dark-700 border border-white/10'}`}>
              <step.icon className={`w-4 h-4 ${isCompleted ? 'text-white' : 'text-gray-600'}`} />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 pt-1">
              <div className="flex items-center gap-2">
                <span className={`font-semibold text-sm ${isCompleted ? 'text-white' : 'text-gray-500'}`}>
                  {step.label}
                </span>
                {isCurrent && (
                  <span className="badge-green text-xs animate-pulse">Current</span>
                )}
              </div>
              {logEntry && (
                <>
                  <p className="text-xs text-gray-400 mt-0.5">{logEntry.message}</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {logEntry.timestamp && new Date(logEntry.timestamp).toLocaleString()}
                  </p>
                </>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function Tracking() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [donation, setDonation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)
  const intervalRef = useRef(null)

  const fetchTracking = async () => {
    try {
      const [trackRes, donRes] = await Promise.all([
        donationsAPI.tracking(id),
        donationsAPI.get(id),
      ])
      setData(trackRes.data)
      setDonation(donRes.data)
      setLastUpdated(new Date())
    } catch {
      toast.error('Failed to load tracking info')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTracking()
    // Poll every 30 seconds for real-time updates
    intervalRef.current = setInterval(fetchTracking, 30000)
    return () => clearInterval(intervalRef.current)
  }, [id])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const RISK_COLOR = {
    low: 'text-green-400', medium: 'text-yellow-400', high: 'text-red-400'
  }

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <div className="page-container pt-24 max-w-4xl">

        {/* Back */}
        <Link to="/donor-dashboard" className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              Tracking: {data?.food_name}
            </h1>
            <p className="text-gray-400 text-sm mt-1">Donation #{id}</p>
          </div>
          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <RefreshCw className="w-3 h-3" /> Updated {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            <button onClick={fetchTracking} className="btn-secondary py-2 px-4 text-sm flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Timeline */}
          <div className="glass-card">
            <h2 className="section-title">Donation Journey</h2>
            {data && (
              <StatusTimeline
                timeline={data.timeline}
                currentStatus={data.current_status}
              />
            )}
          </div>

          {/* Details */}
          <div className="space-y-4">
            {/* Food Details Card */}
            {donation && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card"
              >
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary-400" /> Food Details
                </h3>
                <div className="space-y-3">
                  {[
                    { label: 'Food Name', value: donation.food_name },
                    { label: 'Quantity', value: `${donation.quantity_kg} kg` },
                    { label: 'Type', value: donation.is_veg ? '🥗 Vegetarian' : '🍗 Non-Vegetarian' },
                    { label: 'Storage', value: donation.storage_method?.replace('_', ' ') },
                    { label: 'Status', value: donation.status },
                  ].map(item => (
                    <div key={item.label} className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-gray-400 text-sm">{item.label}</span>
                      <span className="text-white text-sm font-medium capitalize">{item.value}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* AI Analysis */}
            {donation?.risk_level && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-card border border-primary-500/20"
              >
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                  🤖 AI Safety Analysis
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">Risk Level</span>
                    <span className={`font-bold ${RISK_COLOR[donation.risk_level]} capitalize`}>
                      {donation.risk_level}
                    </span>
                  </div>
                  {donation.safe_hours_remaining !== null && (
                    <div className="flex justify-between">
                      <span className="text-gray-400 text-sm">Safe Hours Left</span>
                      <span className={`font-bold ${donation.safe_hours_remaining < 2 ? 'text-red-400' : 'text-white'}`}>
                        {donation.safe_hours_remaining?.toFixed(1)}h
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">People Fed</span>
                    <span className="text-accent-400 font-bold">~{donation.serves_people}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">CO₂ Saved</span>
                    <span className="text-green-400 font-bold">{donation.carbon_saved_kg} kg</span>
                  </div>
                  {donation.ai_recommendation && (
                    <div className="mt-3 p-3 rounded-xl bg-primary-500/10 border border-primary-500/20">
                      <p className="text-xs text-gray-300">{donation.ai_recommendation}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* QR Code */}
            {donation?.qr_code_url && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card text-center"
              >
                <h3 className="font-semibold text-white mb-4 flex items-center justify-center gap-2">
                  <QrCode className="w-5 h-5 text-purple-400" /> Pickup Verification QR
                </h3>
                <img
                  src={donation.qr_code_url}
                  alt="QR Code"
                  className="w-40 h-40 mx-auto rounded-xl border border-white/10"
                />
                <p className="text-xs text-gray-400 mt-3">
                  NGO scans this to verify pickup
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
