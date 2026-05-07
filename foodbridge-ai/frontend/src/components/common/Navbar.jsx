// ============================================================
// FoodBridge AI - Shared Navbar
// ============================================================
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import {
  Leaf, LayoutDashboard, Map, BarChart2, Plus,
  LogOut, Menu, X, User, ChevronDown, Bell
} from 'lucide-react'

const NAV_LINKS = [
  { label: 'About', href: '/about' },
  { label: 'Map', href: '/map', auth: true },
  { label: 'Analytics', href: '/analytics', auth: true },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const dashLink = user?.role === 'admin' ? '/admin'
    : user?.role === 'ngo' ? '/ngo-dashboard'
    : '/donor-dashboard'

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-primary-500 rounded-xl flex items-center justify-center
                            group-hover:bg-primary-400 transition-colors shadow-lg shadow-primary-500/30">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl gradient-text">FoodBridge AI</span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.filter(l => !l.auth || user).map(link => (
              <Link
                key={link.href}
                to={link.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${location.pathname === link.href
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                {/* Add Food (donors) */}
                {user.role === 'donor' && (
                  <Link to="/add-food" className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Donate Food
                  </Link>
                )}

                {/* Dashboard link */}
                <Link to={dashLink}
                  className="nav-item py-2 px-3 text-sm"
                  style={{ margin: 0 }}>
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>

                {/* User dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setDropOpen(!dropOpen)}
                    className="flex items-center gap-2 glass px-3 py-2 rounded-xl hover:bg-white/10 transition-all"
                  >
                    <div className="w-7 h-7 bg-primary-500 rounded-lg flex items-center justify-center text-xs font-bold">
                      {user.full_name?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-sm text-gray-300 max-w-[100px] truncate">{user.full_name}</span>
                    <ChevronDown className="w-3 h-3 text-gray-500" />
                  </button>

                  <AnimatePresence>
                    {dropOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        className="absolute right-0 mt-2 w-52 glass rounded-2xl p-2 shadow-2xl z-50"
                      >
                        <div className="px-3 py-2 border-b border-white/10 mb-1">
                          <p className="text-xs text-gray-400">Signed in as</p>
                          <p className="text-sm font-semibold text-white truncate">{user.email}</p>
                          <span className="badge-green text-xs mt-1">{user.role}</span>
                        </div>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl
                                     text-red-400 hover:bg-red-500/10 transition-all text-sm"
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary py-2 px-4 text-sm">Login</Link>
                <Link to="/register" className="btn-primary py-2 px-4 text-sm">Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden glass p-2 rounded-xl"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/5 bg-dark-900/95 backdrop-blur-xl"
          >
            <div className="p-4 space-y-2">
              {NAV_LINKS.filter(l => !l.auth || user).map(link => (
                <Link key={link.href} to={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all">
                  {link.label}
                </Link>
              ))}
              {user ? (
                <>
                  <Link to={dashLink} onClick={() => setMobileOpen(false)}
                    className="block px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/5">
                    Dashboard
                  </Link>
                  <button onClick={handleLogout}
                    className="w-full text-left px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10">
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex gap-2 pt-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary flex-1 text-center py-2">Login</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1 text-center py-2">Register</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
