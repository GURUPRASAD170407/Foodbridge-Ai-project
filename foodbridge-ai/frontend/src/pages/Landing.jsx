// ============================================================
// FoodBridge AI - Landing Page
// ============================================================
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../components/common/Navbar'
import {
  Leaf, Zap, MapPin, BarChart2, Shield, Users,
  ArrowRight, Cpu, Globe, Heart, Award, CheckCircle
} from 'lucide-react'

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
}

const STATS = [
  { value: '2.4M+', label: 'Meals Redirected' },
  { value: '850+', label: 'Active NGOs' },
  { value: '98%', label: 'AI Accuracy' },
  { value: '45K', label: 'Tonnes CO₂ Saved' },
]

const FEATURES = [
  {
    icon: Cpu,
    title: 'AI Spoilage Prediction',
    desc: 'Random Forest & XGBoost models predict safe consumption windows with 98% accuracy based on temperature, humidity, and storage data.',
    color: 'text-primary-400',
    bg: 'bg-primary-500/10',
  },
  {
    icon: MapPin,
    title: 'Smart NGO Matching',
    desc: 'Weighted scoring algorithm matches donations to the nearest, most suitable NGO based on capacity, food type, and availability.',
    color: 'text-accent-400',
    bg: 'bg-accent-500/10',
  },
  {
    icon: BarChart2,
    title: 'Impact Analytics',
    desc: 'Real-time dashboards show food saved, CO₂ reduced, and people fed. Export reports for SDG compliance tracking.',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
  },
  {
    icon: Shield,
    title: 'Secure & Verified',
    desc: 'JWT authentication, QR-based pickup verification, and end-to-end donation tracking ensure complete transparency.',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
  },
  {
    icon: Zap,
    title: 'Real-time Tracking',
    desc: 'Live status updates from donation listing to final delivery. Full lifecycle visibility for donors and NGOs.',
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
  },
  {
    icon: Globe,
    title: 'SDG Aligned',
    desc: 'Directly addresses SDG 2 (Zero Hunger), SDG 11 (Sustainable Cities), SDG 12, and SDG 17 (Partnerships).',
    color: 'text-teal-400',
    bg: 'bg-teal-500/10',
  },
]

const SDGS = [
  { num: '02', title: 'Zero Hunger', color: 'bg-yellow-500', desc: 'Redirect surplus food to feed millions' },
  { num: '11', title: 'Sustainable Cities', color: 'bg-accent-500', desc: 'Reduce urban food waste impact' },
  { num: '12', title: 'Responsible Consumption', color: 'bg-primary-500', desc: 'Optimize food resource use' },
  { num: '17', title: 'Partnerships', color: 'bg-blue-500', desc: 'Connect donors, NGOs & communities' },
]

const HOW = [
  { step: '01', title: 'List Surplus Food', desc: 'Donors upload food details, photos, and location. AI instantly analyzes safety.' },
  { step: '02', title: 'AI Analysis', desc: 'ML model predicts safe hours, risk level, and generates pickup recommendations.' },
  { step: '03', title: 'Match & Route', desc: 'Algorithm finds the best NGO. Optimal route calculated for fast pickup.' },
  { step: '04', title: 'Track & Impact', desc: 'QR-verified pickup. Carbon savings and impact metrics generated automatically.' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />

      {/* ── Hero ────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center overflow-hidden pt-16 bg-grid">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-accent-500/10 rounded-full blur-3xl" />
        </div>

        <div className="page-container relative z-10 py-24">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full mb-8"
            >
              <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" />
              <span className="text-sm text-primary-400 font-medium">AI-Powered Food Waste Reduction</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6"
            >
              Bridge the Gap Between{' '}
              <span className="gradient-text">Food Waste</span> &{' '}
              <span className="text-accent-400">Hunger</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-gray-400 text-xl leading-relaxed mb-10 max-w-2xl mx-auto"
            >
              FoodBridge AI connects restaurants, hostels, and event organizers with food banks using
              machine learning to predict spoilage, match NGOs, and track every meal's journey.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link to="/register" className="btn-primary text-base px-8 py-4 flex items-center gap-2 justify-center">
                Start Donating <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/about" className="btn-secondary text-base px-8 py-4">
                Learn About SDGs
              </Link>
            </motion.div>

            {/* Stats bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16"
            >
              {STATS.map((s) => (
                <div key={s.label} className="glass-card text-center py-4">
                  <div className="text-3xl font-bold font-display gradient-text">{s.value}</div>
                  <div className="text-xs text-gray-400 mt-1">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── How It Works ────────────────────────────────── */}
      <section className="py-24 relative">
        <div className="page-container">
          <motion.div {...fadeUp} className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-white mb-4">
              How <span className="gradient-text">FoodBridge AI</span> Works
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              From surplus food to impactful donation in four intelligent steps.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-6 relative">
            {HOW.map((step, i) => (
              <motion.div
                key={step.step}
                {...fadeUp}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="glass-card relative"
              >
                <div className="text-5xl font-black font-display text-primary-500/20 mb-4">{step.step}</div>
                <h3 className="font-semibold text-white text-lg mb-2">{step.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{step.desc}</p>
                {i < HOW.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-3 w-6 h-6">
                    <ArrowRight className="text-primary-500/40 w-6 h-6 -translate-y-1/2" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ────────────────────────────────────── */}
      <section className="py-24">
        <div className="page-container">
          <motion.div {...fadeUp} className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-white mb-4">
              Industry-Grade <span className="gradient-text">AI Features</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                {...fadeUp}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="glass-card group"
              >
                <div className={`w-12 h-12 ${f.bg} rounded-2xl flex items-center justify-center mb-4
                                 group-hover:scale-110 transition-transform duration-300`}>
                  <f.icon className={`w-6 h-6 ${f.color}`} />
                </div>
                <h3 className="font-semibold text-white text-lg mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SDG Section ─────────────────────────────────── */}
      <section className="py-24 bg-dark-800/50">
        <div className="page-container">
          <motion.div {...fadeUp} className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-white mb-4">
              Aligned with UN <span className="gradient-text">Sustainable Development Goals</span>
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SDGS.map((sdg, i) => (
              <motion.div
                key={sdg.num}
                {...fadeUp}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="glass-card text-center"
              >
                <div className={`w-16 h-16 ${sdg.color} rounded-2xl flex items-center justify-center
                                  mx-auto mb-4 text-2xl font-black text-white font-display`}>
                  {sdg.num}
                </div>
                <h3 className="font-bold text-white mb-2">{sdg.title}</h3>
                <p className="text-gray-400 text-sm">{sdg.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────── */}
      <section className="py-24">
        <div className="page-container">
          <motion.div
            {...fadeUp}
            className="glass rounded-3xl p-12 text-center relative overflow-hidden"
            style={{ borderColor: 'rgba(16,185,129,0.3)' }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary-500/5 to-accent-500/5" />
            <div className="relative z-10">
              <Heart className="w-14 h-14 text-primary-400 mx-auto mb-6" />
              <h2 className="font-display text-4xl font-bold text-white mb-4">
                Ready to Make an Impact?
              </h2>
              <p className="text-gray-400 max-w-xl mx-auto mb-8">
                Join thousands of restaurants, bakeries, and NGOs already using FoodBridge AI
                to turn food waste into hope.
              </p>
              <div className="flex gap-4 justify-center">
                <Link to="/register?role=donor" className="btn-primary px-8 py-4">
                  I Have Surplus Food
                </Link>
                <Link to="/register?role=ngo" className="btn-accent px-8 py-4">
                  I'm an NGO / Food Bank
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────── */}
      <footer className="border-t border-white/5 py-10">
        <div className="page-container text-center text-gray-500 text-sm">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Leaf className="w-4 h-4 text-primary-400" />
            <span className="font-display font-bold text-white">FoodBridge AI</span>
          </div>
          <p>Fighting hunger, reducing waste. One meal at a time.</p>
          <p className="mt-2">© 2024 FoodBridge AI. Aligned with UN SDGs 2, 11, 12, 17.</p>
        </div>
      </footer>
    </div>
  )
}
