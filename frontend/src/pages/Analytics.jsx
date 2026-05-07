// ============================================================
// FoodBridge AI - Analytics Dashboard
// ============================================================
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { analyticsAPI } from '../services/api'
import Navbar from '../components/common/Navbar'
import { Leaf, Users, TrendingUp, Zap, Globe, TreePine } from 'lucide-react'
import toast from 'react-hot-toast'

const COLORS = ['#10b981', '#f97316', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass px-3 py-2 rounded-xl border border-white/10 text-xs">
      <p className="text-gray-300 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  )
}

export default function Analytics() {
  const [summary, setSummary] = useState(null)
  const [weekly, setWeekly] = useState([])
  const [categories, setCategories] = useState([])
  const [cities, setCities] = useState([])
  const [risks, setRisks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      analyticsAPI.summary(),
      analyticsAPI.weeklyTrend(),
      analyticsAPI.byCategory(),
      analyticsAPI.byCity(),
      analyticsAPI.riskDistribution(),
    ]).then(([s, w, c, ci, r]) => {
      setSummary(s.data)
      setWeekly(w.data)
      setCategories(c.data)
      setCities(ci.data)
      setRisks(r.data)
    }).catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const STAT_CARDS = summary ? [
    { icon: Leaf, label: 'Total Food Saved', value: `${summary.total_food_kg?.toFixed(0)} kg`, color: 'text-primary-400', bg: 'bg-primary-500/10', sub: 'since platform launch' },
    { icon: Users, label: 'People Fed', value: summary.total_people_fed?.toLocaleString(), color: 'text-accent-400', bg: 'bg-accent-500/10', sub: 'estimated meals served' },
    { icon: Zap, label: 'CO₂ Prevented', value: `${summary.total_carbon_saved?.toFixed(0)} kg`, color: 'text-blue-400', bg: 'bg-blue-500/10', sub: 'carbon emissions reduced' },
    { icon: TreePine, label: 'Equivalent Trees', value: summary.co2_equivalent_trees, color: 'text-green-400', bg: 'bg-green-500/10', sub: 'trees worth of CO₂ absorbed' },
    { icon: TrendingUp, label: 'Total Donations', value: summary.total_donations, color: 'text-purple-400', bg: 'bg-purple-500/10', sub: `${summary.completed_donations} completed` },
    { icon: Globe, label: 'Active NGOs', value: summary.active_ngos, color: 'text-teal-400', bg: 'bg-teal-500/10', sub: `${summary.active_donors} active donors` },
  ] : []

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <div className="page-container pt-24">

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display text-3xl font-bold text-white">Impact Analytics</h1>
          <p className="text-gray-400 mt-1">Real-time insights on food saved and hunger fought</p>
        </motion.div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {STAT_CARDS.map((s, i) => (
            <motion.div key={s.label}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="glass-card"
            >
              <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div className="text-2xl font-bold font-display text-white">{s.value}</div>
              <div className="text-sm font-medium text-gray-300 mt-1">{s.label}</div>
              <div className="text-xs text-gray-500 mt-0.5">{s.sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Charts Row 1 */}
        <div className="grid lg:grid-cols-3 gap-6 mb-6">
          {/* Weekly trend — area chart */}
          <div className="lg:col-span-2 chart-wrapper">
            <h3 className="text-white font-semibold mb-4">Weekly Donation Trend</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={weekly}>
                <defs>
                  <linearGradient id="gradDon" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradKg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 12 }} />
                <Area type="monotone" dataKey="donations" name="Donations" stroke="#10b981" fill="url(#gradDon)" strokeWidth={2} />
                <Area type="monotone" dataKey="food_kg" name="Food (kg)" stroke="#f97316" fill="url(#gradKg)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Risk distribution — pie */}
          <div className="chart-wrapper">
            <h3 className="text-white font-semibold mb-4">Risk Distribution</h3>
            {risks.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-gray-500">No data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={risks} dataKey="count" nameKey="level" cx="50%" cy="50%" outerRadius={80}
                    label={({ level, percent }) => `${level} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {risks.map((entry, i) => (
                      <Cell key={i} fill={
                        entry.level === 'low' ? '#10b981' :
                        entry.level === 'medium' ? '#f59e0b' : '#ef4444'
                      } />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* By category */}
          <div className="chart-wrapper">
            <h3 className="text-white font-semibold mb-4">Donations by Food Category</h3>
            {categories.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-gray-500">No data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={categories} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" name="Donations" radius={[0, 6, 6, 0]}>
                    {categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* By city */}
          <div className="chart-wrapper">
            <h3 className="text-white font-semibold mb-4">Top Cities by Donations</h3>
            {cities.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-gray-500">No data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={cities}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="city" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="donations" name="Donations" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="food_kg" name="Food (kg)" fill="#f97316" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
