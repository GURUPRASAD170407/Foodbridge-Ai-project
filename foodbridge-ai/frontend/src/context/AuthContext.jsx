// ============================================================
// FoodBridge AI - Auth Context (Global State)
// ============================================================
import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Load user from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('fb_user')
    const token = localStorage.getItem('fb_token')
    if (stored && token) {
      try {
        setUser(JSON.parse(stored))
      } catch { logout() }
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const { data } = await authAPI.login({ email, password })
    localStorage.setItem('fb_token', data.access_token)
    localStorage.setItem('fb_user', JSON.stringify(data.user))
    setUser(data.user)
    toast.success(`Welcome back, ${data.user.full_name}! 👋`)
    return data.user
  }

  const register = async (payload) => {
    const { data } = await authAPI.register(payload)
    localStorage.setItem('fb_token', data.access_token)
    localStorage.setItem('fb_user', JSON.stringify(data.user))
    setUser(data.user)
    toast.success('Account created! Welcome to FoodBridge AI 🌱')
    return data.user
  }

  const logout = () => {
    localStorage.removeItem('fb_token')
    localStorage.removeItem('fb_user')
    setUser(null)
    toast.success('Logged out successfully')
  }

  const isRole = (...roles) => user && roles.includes(user.role)

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, isRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
