// ============================================================
// FoodBridge AI - Login & Register Pages
// ============================================================
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { Leaf, Eye, EyeOff, Mail, Lock, User, Building, Phone, MapPin } from 'lucide-react'
import toast from 'react-hot-toast'

// ── Login Page ────────────────────────────────────────────
export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await login(email, password)
      const dest = user.role === 'admin' ? '/admin'
        : user.role === 'ngo' ? '/ngo-dashboard'
        : '/donor-dashboard'
      navigate(dest)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed. Check credentials.')
    } finally {
      setLoading(false)
    }
  }

  // Quick demo accounts
  const DEMO = [
    { label: 'Admin', email: 'admin@foodbridge.ai', pass: 'Admin@1234' },
    { label: 'NGO', email: 'akshaya@foodbridge.ai', pass: 'Ngo@1234' },
  ]

  return (
    <div className="min-h-screen bg-dark-900 bg-grid flex items-center justify-center px-4 py-16">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-3xl p-8 w-full max-w-md relative"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-500/30">
            <Leaf className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Welcome back</h1>
          <p className="text-gray-400 text-sm mt-1">Sign in to FoodBridge AI</p>
        </div>

        {/* Demo buttons */}
        <div className="flex gap-2 mb-6">
          {DEMO.map(d => (
            <button key={d.label}
              onClick={() => { setEmail(d.email); setPassword(d.pass) }}
              className="flex-1 text-xs glass py-2 px-3 rounded-lg text-primary-400 hover:bg-primary-500/10 transition-all">
              Demo: {d.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input id="login-email" type="email" value={email} onChange={e => setEmail(e.target.value)}
                required className="input-field pl-10" placeholder="you@example.com" />
            </div>
          </div>

          <div>
            <label className="label">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input id="login-password" type={show ? 'text' : 'password'} value={password}
                onChange={e => setPassword(e.target.value)} required
                className="input-field pl-10 pr-10" placeholder="••••••••" />
              <button type="button" onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base mt-2">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing in...
              </span>
            ) : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium">
            Create one free
          </Link>
        </p>
      </motion.div>
    </div>
  )
}

// ── Register Page ─────────────────────────────────────────
export function Register() {
  const [searchParams] = useSearchParams()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    full_name: '', email: '', password: '',
    role: searchParams.get('role') || 'donor',
    organization_name: '', organization_type: 'Restaurant',
    phone: '', city: '', latitude: null, longitude: null,
  })
  const { register } = useAuth()
  const navigate = useNavigate()

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await register(form)
      const dest = user.role === 'ngo' ? '/ngo-dashboard' : '/donor-dashboard'
      navigate(dest)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const ORG_TYPES = ['Restaurant', 'Hotel', 'Hostel', 'Cafeteria', 'Bakery', 'Supermarket',
    'Marriage Hall', 'Event Organizer', 'School/College', 'Corporate', 'Other']

  return (
    <div className="min-h-screen bg-dark-900 bg-grid flex items-center justify-center px-4 py-16">
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-accent-500/8 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-3xl p-8 w-full max-w-lg"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-accent-500 rounded-2xl
                          flex items-center justify-center mx-auto mb-4">
            <Leaf className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Join FoodBridge AI</h1>
          <p className="text-gray-400 text-sm mt-1">Start fighting hunger today</p>
        </div>

        {/* Role toggle */}
        <div className="glass rounded-2xl p-1 flex mb-6">
          {['donor', 'ngo'].map(r => (
            <button key={r} onClick={() => update('role', r)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200
                ${form.role === r ? 'bg-primary-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}>
              {r === 'donor' ? '🍽️ Food Donor' : '🤝 NGO / Food Bank'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Personal Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="text" required value={form.full_name} onChange={e => update('full_name', e.target.value)}
                  className="input-field pl-10" placeholder="Your full name" />
              </div>
            </div>

            <div className="col-span-2">
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="email" required value={form.email} onChange={e => update('email', e.target.value)}
                  className="input-field pl-10" placeholder="you@example.com" />
              </div>
            </div>

            <div className="col-span-2">
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="password" required minLength={6} value={form.password}
                  onChange={e => update('password', e.target.value)}
                  className="input-field pl-10" placeholder="Min. 6 characters" />
              </div>
            </div>
          </div>

          {/* Organization Info */}
          <div className="border-t border-white/10 pt-4">
            <p className="text-xs text-gray-500 mb-3">Organization Details</p>
            <div className="space-y-3">
              <div>
                <label className="label">Organization Name</label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input type="text" value={form.organization_name}
                    onChange={e => update('organization_name', e.target.value)}
                    className="input-field pl-10" placeholder="e.g. Sharma's Dhaba, Hope NGO" />
                </div>
              </div>

              {form.role === 'donor' && (
                <div>
                  <label className="label">Organization Type</label>
                  <select value={form.organization_type} onChange={e => update('organization_type', e.target.value)}
                    className="input-field">
                    {ORG_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input type="tel" value={form.phone} onChange={e => update('phone', e.target.value)}
                      className="input-field pl-10" placeholder="+91 9876543210" />
                  </div>
                </div>
                <div>
                  <label className="label">City</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input type="text" value={form.city} onChange={e => update('city', e.target.value)}
                      className="input-field pl-10" placeholder="Mumbai" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base mt-2">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Creating account...
              </span>
            ) : `Create ${form.role === 'ngo' ? 'NGO' : 'Donor'} Account →`}
          </button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">Sign in</Link>
        </p>
      </motion.div>
    </div>
  )
}

export default Login
