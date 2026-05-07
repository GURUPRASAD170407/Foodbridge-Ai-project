// ============================================================
// FoodBridge AI - Admin Dashboard
// ============================================================
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { adminAPI, analyticsAPI } from '../services/api'
import Navbar from '../components/common/Navbar'
import { Users, Package, Shield, ToggleLeft, ToggleRight, Search } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [donations, setDonations] = useState([])
  const [summary, setSummary] = useState(null)
  const [tab, setTab] = useState('users')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      adminAPI.users(roleFilter || undefined),
      adminAPI.allDonations(),
      analyticsAPI.summary(),
    ]).then(([u, d, s]) => {
      setUsers(u.data)
      setDonations(d.data)
      setSummary(s.data)
    }).catch(() => toast.error('Failed to load admin data'))
      .finally(() => setLoading(false))
  }, [roleFilter])

  const toggleUser = async (id) => {
    try {
      const res = await adminAPI.toggleUser(id)
      setUsers(prev => prev.map(u =>
        u.id === id ? { ...u, is_active: res.data.is_active } : u
      ))
      toast.success(res.data.message)
    } catch { toast.error('Failed to update user') }
  }

  const filteredUsers = users.filter(u =>
    !search ||
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.city?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <div className="page-container pt-24">

        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Admin Control Panel</h1>
            <p className="text-gray-400 text-sm mt-0.5">FoodBridge AI Platform Management</p>
          </div>
        </div>

        {/* Platform Stats */}
        {summary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Users', value: users.length, icon: '👥' },
              { label: 'Total Donations', value: summary.total_donations, icon: '📦' },
              { label: 'Food Saved (kg)', value: summary.total_food_kg?.toFixed(0), icon: '🌾' },
              { label: 'People Fed', value: summary.total_people_fed, icon: '🍽️' },
            ].map(s => (
              <div key={s.label} className="glass-card text-center">
                <div className="text-3xl mb-2">{s.icon}</div>
                <div className="text-2xl font-bold font-display text-white">{s.value}</div>
                <div className="text-xs text-gray-400 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="glass rounded-2xl p-1 flex mb-6 w-fit">
          {['users', 'donations'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200
                ${tab === t ? 'bg-primary-500 text-white' : 'text-gray-400 hover:text-white'}`}>
              {t === 'users' ? `👥 Users (${filteredUsers.length})` : `📦 Donations (${donations.length})`}
            </button>
          ))}
        </div>

        {tab === 'users' && (
          <div className="glass-card">
            {/* Search & filter */}
            <div className="flex gap-3 mb-6 flex-wrap">
              <div className="relative flex-1 min-w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                  className="input-field pl-10" placeholder="Search by name, email, city..." />
              </div>
              <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
                className="input-field w-auto">
                <option value="">All Roles</option>
                <option value="donor">Donors</option>
                <option value="ngo">NGOs</option>
                <option value="admin">Admins</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-500 text-xs border-b border-white/10">
                    <th className="text-left pb-3 font-medium">User</th>
                    <th className="text-left pb-3 font-medium">Role</th>
                    <th className="text-left pb-3 font-medium">Organization</th>
                    <th className="text-left pb-3 font-medium">City</th>
                    <th className="text-left pb-3 font-medium">Status</th>
                    <th className="text-left pb-3 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredUsers.map((u, i) => (
                    <motion.tr key={u.id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="hover:bg-white/2 transition-colors">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary-500/20 rounded-lg flex items-center justify-center
                                          text-sm font-bold text-primary-400">
                            {u.full_name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="text-white font-medium">{u.full_name}</p>
                            <p className="text-gray-500 text-xs">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <span className={`badge ${u.role === 'admin' ? 'badge-red' : u.role === 'ngo' ? 'badge-blue' : 'badge-green'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-gray-400">{u.organization_name || '—'}</td>
                      <td className="py-3 pr-4 text-gray-400">{u.city || '—'}</td>
                      <td className="py-3 pr-4">
                        <span className={`badge ${u.is_active ? 'badge-green' : 'badge-gray'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3">
                        <button onClick={() => toggleUser(u.id)}
                          className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg transition-all
                            ${u.is_active
                              ? 'text-red-400 hover:bg-red-500/10'
                              : 'text-green-400 hover:bg-green-500/10'
                            }`}>
                          {u.is_active
                            ? <><ToggleRight className="w-4 h-4" /> Deactivate</>
                            : <><ToggleLeft className="w-4 h-4" /> Activate</>
                          }
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'donations' && (
          <div className="glass-card">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-500 text-xs border-b border-white/10">
                    <th className="text-left pb-3 font-medium">ID</th>
                    <th className="text-left pb-3 font-medium">Food</th>
                    <th className="text-left pb-3 font-medium">Qty (kg)</th>
                    <th className="text-left pb-3 font-medium">City</th>
                    <th className="text-left pb-3 font-medium">Status</th>
                    <th className="text-left pb-3 font-medium">Risk</th>
                    <th className="text-left pb-3 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {donations.map((d, i) => (
                    <motion.tr key={d.id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className="hover:bg-white/2 transition-colors">
                      <td className="py-3 pr-4 text-gray-400">#{d.id}</td>
                      <td className="py-3 pr-4 text-white font-medium">{d.food_name}</td>
                      <td className="py-3 pr-4 text-gray-400">{d.quantity_kg}</td>
                      <td className="py-3 pr-4 text-gray-400">{d.city || '—'}</td>
                      <td className="py-3 pr-4">
                        <span className={`badge ${
                          d.status === 'delivered' ? 'badge-green' :
                          d.status === 'pending' ? 'badge-yellow' :
                          d.status === 'expired' ? 'badge-red' : 'badge-blue'
                        }`}>{d.status}</span>
                      </td>
                      <td className="py-3 pr-4">
                        {d.risk_level ? (
                          <span className={`badge ${
                            d.risk_level === 'low' ? 'badge-green' :
                            d.risk_level === 'medium' ? 'badge-yellow' : 'badge-red'
                          }`}>{d.risk_level}</span>
                        ) : '—'}
                      </td>
                      <td className="py-3 text-gray-500 text-xs">
                        {d.created_at && new Date(d.created_at).toLocaleDateString()}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
