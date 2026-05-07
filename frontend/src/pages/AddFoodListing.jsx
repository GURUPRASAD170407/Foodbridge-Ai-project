// ============================================================
// FoodBridge AI - Add Food Listing (with Live AI Prediction)
// ============================================================
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { donationsAPI, predictAPI } from '../services/api'
import Navbar from '../components/common/Navbar'
import {
  Cpu, Upload, Clock, Thermometer, Package, Droplets,
  MapPin, Scale, CheckCircle, AlertTriangle, XCircle,
  Leaf, ChevronRight, Loader
} from 'lucide-react'
import toast from 'react-hot-toast'

const FOOD_TYPES = ['rice', 'curry', 'bread', 'dal', 'vegetables', 'salad',
  'meat', 'fish', 'soup', 'snacks', 'dessert', 'fruits', 'dairy', 'other']
const STORAGE_METHODS = [
  { value: 'room_temp', label: '🌡️ Room Temperature' },
  { value: 'refrigerated', label: '❄️ Refrigerated' },
  { value: 'frozen', label: '🧊 Frozen' },
  { value: 'hot_kept', label: '🔥 Hot Kept' },
]
const PACKAGING = [
  { value: 'open', label: 'Open Container' },
  { value: 'covered', label: 'Covered' },
  { value: 'sealed', label: 'Sealed Box' },
  { value: 'vacuum', label: 'Vacuum Sealed' },
]

const RISK_CONFIG = {
  low:    { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30', label: 'Low Risk' },
  medium: { icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', label: 'Medium Risk' },
  high:   { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', label: 'High Risk' },
}

export default function AddFoodListing() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    food_name: '', food_type: 'rice', is_veg: true,
    quantity_kg: 5, description: '',
    cooked_at: new Date().toISOString().slice(0, 16),
    storage_method: 'room_temp', packaging_type: 'open',
    ambient_temperature: 25, humidity_percent: 60,
    pickup_address: '', city: '', pickup_lat: '', pickup_lng: '',
  })
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [predicting, setPredicting] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  // Live AI prediction (runs when relevant fields change)
  const runPrediction = async () => {
    if (!form.quantity_kg || !form.food_type) return
    setPredicting(true)
    try {
      const cookedAt = new Date(form.cooked_at)
      const hoursSince = (Date.now() - cookedAt.getTime()) / 3600000

      const { data } = await predictAPI.predict({
        food_type: form.food_type,
        is_veg: form.is_veg,
        storage_method: form.storage_method,
        packaging_type: form.packaging_type,
        ambient_temperature: parseFloat(form.ambient_temperature),
        humidity_percent: parseFloat(form.humidity_percent),
        quantity_kg: parseFloat(form.quantity_kg),
        hours_since_cooked: Math.max(0, hoursSince),
      })
      setPrediction(data)
    } catch {
      toast.error('AI prediction unavailable. Will retry on submit.')
    } finally {
      setPredicting(false)
    }
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImage(file)
    const reader = new FileReader()
    reader.onload = (ev) => setPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => { if (v !== '' && v !== null) fd.append(k, v) })
    if (image) fd.append('image', image)

    try {
      const { data } = await donationsAPI.create(fd)
      toast.success('🎉 Donation listed! AI is matching NGOs...')
      navigate(`/track/${data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create donation')
    } finally {
      setSubmitting(false)
    }
  }

  const riskConf = prediction ? RISK_CONFIG[prediction.risk_level] : null

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <div className="page-container pt-24 max-w-5xl">

        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-white">List Surplus Food</h1>
          <p className="text-gray-400 mt-1">AI will instantly analyze safety and match with nearby NGOs</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Form — 3 cols */}
          <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-6">

            {/* Basic Info */}
            <div className="glass-card space-y-4">
              <h2 className="font-semibold text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-primary-400" /> Food Details
              </h2>

              <div>
                <label className="label">Food Name *</label>
                <input required type="text" value={form.food_name} onChange={e => update('food_name', e.target.value)}
                  className="input-field" placeholder="e.g. Biryani, Dal Makhani, Birthday Cake..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Food Type *</label>
                  <select value={form.food_type} onChange={e => { update('food_type', e.target.value); setPrediction(null) }}
                    className="input-field capitalize">
                    {FOOD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Quantity (kg) *</label>
                  <div className="relative">
                    <Scale className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input type="number" min={0.1} step={0.1} required value={form.quantity_kg}
                      onChange={e => update('quantity_kg', e.target.value)}
                      className="input-field pl-10" placeholder="5.0" />
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => update('is_veg', true)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all
                    ${form.is_veg ? 'bg-green-500/20 text-green-400 border-green-500/40' : 'glass text-gray-400 border-white/10'}`}>
                  🥗 Vegetarian
                </button>
                <button type="button" onClick={() => update('is_veg', false)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all
                    ${!form.is_veg ? 'bg-red-500/20 text-red-400 border-red-500/40' : 'glass text-gray-400 border-white/10'}`}>
                  🍗 Non-Vegetarian
                </button>
              </div>

              <div>
                <label className="label">Description (optional)</label>
                <textarea value={form.description} onChange={e => update('description', e.target.value)}
                  rows={2} className="input-field resize-none"
                  placeholder="Any additional info — allergens, packaging notes..." />
              </div>
            </div>

            {/* Storage & Environment — AI inputs */}
            <div className="glass-card space-y-4">
              <h2 className="font-semibold text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-accent-400" /> AI Safety Analysis Inputs
                <span className="text-xs text-gray-500">(used for ML prediction)</span>
              </h2>

              <div>
                <label className="label flex items-center gap-2">
                  <Clock className="w-3 h-3" /> When was it cooked? *
                </label>
                <input type="datetime-local" required value={form.cooked_at}
                  onChange={e => { update('cooked_at', e.target.value); setPrediction(null) }}
                  className="input-field" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Storage Method</label>
                  <select value={form.storage_method}
                    onChange={e => { update('storage_method', e.target.value); setPrediction(null) }}
                    className="input-field">
                    {STORAGE_METHODS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Packaging</label>
                  <select value={form.packaging_type}
                    onChange={e => { update('packaging_type', e.target.value); setPrediction(null) }}
                    className="input-field">
                    {PACKAGING.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label flex items-center gap-2">
                    <Thermometer className="w-3 h-3" /> Ambient Temp (°C)
                  </label>
                  <input type="number" step={0.5} value={form.ambient_temperature}
                    onChange={e => { update('ambient_temperature', e.target.value); setPrediction(null) }}
                    className="input-field" placeholder="25" />
                  <input type="range" min={0} max={50} step={1} value={form.ambient_temperature}
                    onChange={e => { update('ambient_temperature', e.target.value); setPrediction(null) }}
                    className="w-full mt-2 accent-primary-500" />
                </div>
                <div>
                  <label className="label flex items-center gap-2">
                    <Droplets className="w-3 h-3" /> Humidity (%)
                  </label>
                  <input type="number" step={1} value={form.humidity_percent}
                    onChange={e => { update('humidity_percent', e.target.value); setPrediction(null) }}
                    className="input-field" placeholder="60" />
                  <input type="range" min={0} max={100} step={1} value={form.humidity_percent}
                    onChange={e => { update('humidity_percent', e.target.value); setPrediction(null) }}
                    className="w-full mt-2 accent-primary-500" />
                </div>
              </div>

              {/* Run AI button */}
              <button type="button" onClick={runPrediction} disabled={predicting}
                className="btn-accent w-full flex items-center justify-center gap-2">
                {predicting
                  ? <><Loader className="w-4 h-4 animate-spin" /> Analyzing...</>
                  : <><Cpu className="w-4 h-4" /> Run AI Safety Check</>
                }
              </button>
            </div>

            {/* Pickup Location */}
            <div className="glass-card space-y-4">
              <h2 className="font-semibold text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-400" /> Pickup Location
              </h2>
              <div>
                <label className="label">Pickup Address *</label>
                <input required type="text" value={form.pickup_address}
                  onChange={e => update('pickup_address', e.target.value)}
                  className="input-field" placeholder="Street, Area, City" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="label">City</label>
                  <input type="text" value={form.city} onChange={e => update('city', e.target.value)}
                    className="input-field" placeholder="Mumbai" />
                </div>
                <div>
                  <label className="label">Latitude</label>
                  <input type="number" step="any" value={form.pickup_lat}
                    onChange={e => update('pickup_lat', e.target.value)}
                    className="input-field" placeholder="19.076" />
                </div>
                <div>
                  <label className="label">Longitude</label>
                  <input type="number" step="any" value={form.pickup_lng}
                    onChange={e => update('pickup_lng', e.target.value)}
                    className="input-field" placeholder="72.877" />
                </div>
              </div>
            </div>

            {/* Image */}
            <div className="glass-card">
              <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
                <Upload className="w-5 h-5 text-purple-400" /> Food Photo (optional)
              </h2>
              <label className="block">
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                <div className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all
                  ${preview ? 'border-primary-500/40' : 'border-white/10 hover:border-primary-500/30'}`}>
                  {preview
                    ? <img src={preview} alt="preview" className="max-h-40 mx-auto rounded-xl object-cover" />
                    : (
                      <div>
                        <Upload className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                        <p className="text-gray-400 text-sm">Drop an image or click to upload</p>
                        <p className="text-gray-600 text-xs mt-1">PNG, JPG up to 5MB</p>
                      </div>
                    )
                  }
                </div>
              </label>
            </div>

            {/* Submit */}
            <button type="submit" disabled={submitting} className="btn-primary w-full py-4 text-base">
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader className="w-5 h-5 animate-spin" /> Listing &amp; matching NGOs...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Leaf className="w-5 h-5" /> Submit Donation <ChevronRight className="w-5 h-5" />
                </span>
              )}
            </button>
          </form>

          {/* AI Prediction Panel — 2 cols */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 space-y-4">
              <AnimatePresence mode="wait">
                {predicting && (
                  <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="glass-card text-center py-8">
                    <div className="w-12 h-12 border-4 border-accent-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-400 text-sm">AI is analyzing food safety...</p>
                  </motion.div>
                )}

                {prediction && !predicting && (
                  <motion.div key="result"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`glass-card border ${riskConf.border}`}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-10 h-10 ${riskConf.bg} rounded-xl flex items-center justify-center`}>
                        <riskConf.icon className={`w-5 h-5 ${riskConf.color}`} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">AI Safety Analysis</p>
                        <p className={`font-bold ${riskConf.color}`}>{riskConf.label}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center p-3 rounded-xl bg-dark-700/40">
                        <span className="text-gray-400 text-sm">Safe for</span>
                        <span className="font-bold text-white text-lg">
                          {prediction.predicted_safe_hours?.toFixed(1)} hours
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-3 rounded-xl bg-dark-700/40">
                        <span className="text-gray-400 text-sm">Confidence</span>
                        <span className="text-primary-400 font-semibold">
                          {(prediction.confidence_score * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-3 rounded-xl bg-dark-700/40">
                        <span className="text-gray-400 text-sm">People can be fed</span>
                        <span className="text-accent-400 font-semibold">~{prediction.people_that_can_be_fed}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 rounded-xl bg-dark-700/40">
                        <span className="text-gray-400 text-sm">CO₂ impact saved</span>
                        <span className="text-green-400 font-semibold">{prediction.carbon_impact_kg} kg</span>
                      </div>
                    </div>

                    <div className={`mt-4 p-3 rounded-xl ${riskConf.bg} border ${riskConf.border}`}>
                      <p className="text-xs font-medium text-white mb-1">🤖 AI Recommendation</p>
                      <p className="text-xs text-gray-300">{prediction.recommendation}</p>
                    </div>

                    <p className={`mt-3 text-xs text-center ${riskConf.color}`}>
                      {prediction.urgency_message}
                    </p>
                  </motion.div>
                )}

                {!prediction && !predicting && (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="glass-card text-center py-10">
                    <Cpu className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">Fill in the food details then click</p>
                    <p className="text-accent-400 font-semibold mt-1">Run AI Safety Check</p>
                    <p className="text-gray-600 text-xs mt-3">
                      Our ML model predicts safe consumption window,
                      risk level, and optimal pickup timing
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Tips */}
              <div className="glass-card">
                <h3 className="text-sm font-semibold text-white mb-3">💡 Pro Tips</h3>
                <ul className="space-y-2 text-xs text-gray-400">
                  <li className="flex gap-2"><span className="text-primary-400">→</span> Lower temperature = longer safe window</li>
                  <li className="flex gap-2"><span className="text-primary-400">→</span> Sealed packaging extends freshness by 30%</li>
                  <li className="flex gap-2"><span className="text-primary-400">→</span> Non-veg food needs faster pickup</li>
                  <li className="flex gap-2"><span className="text-primary-400">→</span> Adding coordinates helps find closer NGOs</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
