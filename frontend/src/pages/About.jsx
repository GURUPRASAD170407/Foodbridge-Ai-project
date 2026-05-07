// ============================================================
// FoodBridge AI - About SDGs Page
// ============================================================
import { motion } from 'framer-motion'
import Navbar from '../components/common/Navbar'
import { Link } from 'react-router-dom'
import { ArrowRight, Target, Globe, Heart, Handshake } from 'lucide-react'

const SDGS = [
  {
    num: '02',
    title: 'Zero Hunger',
    icon: Heart,
    color: 'bg-yellow-500',
    textColor: 'text-yellow-400',
    border: 'border-yellow-500/30',
    bg: 'bg-yellow-500/10',
    target: '2030: End hunger and all forms of malnutrition',
    how: [
      'Redirects surplus food to food banks and shelters',
      'Reduces food waste by 60% through AI prediction',
      'Ensures nutritionally safe food reaches communities',
      'Creates systematic food distribution networks',
    ],
    stats: '811 million people go to bed hungry every night'
  },
  {
    num: '11',
    title: 'Sustainable Cities & Communities',
    icon: Globe,
    color: 'bg-orange-500',
    textColor: 'text-orange-400',
    border: 'border-orange-500/30',
    bg: 'bg-orange-500/10',
    target: '2030: Make cities inclusive, safe, resilient and sustainable',
    how: [
      'Maps food waste hotspots in urban areas',
      'Enables smart city food logistics infrastructure',
      'Reduces landfill burden from wasted food',
      'Builds community resilience through local networks',
    ],
    stats: '1.3 billion tonnes of food wasted globally per year'
  },
  {
    num: '12',
    title: 'Responsible Consumption & Production',
    icon: Target,
    color: 'bg-primary-500',
    textColor: 'text-primary-400',
    border: 'border-primary-500/30',
    bg: 'bg-primary-500/10',
    target: '2030: Halve per capita global food waste',
    how: [
      'AI-driven spoilage detection prevents premature disposal',
      'Carbon footprint tracking for every donation',
      'Encourages responsible production practices in food industry',
      'Real-time analytics for institutional food managers',
    ],
    stats: '30% of all food produced is wasted before consumption'
  },
  {
    num: '17',
    title: 'Partnerships for the Goals',
    icon: Handshake,
    color: 'bg-blue-500',
    textColor: 'text-blue-400',
    border: 'border-blue-500/30',
    bg: 'bg-blue-500/10',
    target: '2030: Strengthen global partnership for sustainable development',
    how: [
      'Connects restaurants, hotels, events with NGOs',
      'Open API for integration with other sustainability platforms',
      'Data sharing for policy-making and urban planning',
      'Multi-stakeholder platform spanning public & private sectors',
    ],
    stats: 'Technology is the key multiplier for all SDG goals'
  },
]

export default function About() {
  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-20 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-grid pointer-events-none" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary-500/8 rounded-full blur-3xl" />
        <div className="page-container relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full mb-6">
              <Globe className="w-4 h-4 text-primary-400" />
              <span className="text-sm text-primary-400">UN Sustainable Development Goals</span>
            </div>
            <h1 className="font-display text-5xl font-bold text-white mb-4">
              Technology for a <span className="gradient-text">Hunger-Free World</span>
            </h1>
            <p className="text-gray-400 text-xl max-w-2xl mx-auto">
              FoodBridge AI directly addresses four UN SDGs by combining artificial intelligence
              with community action to eliminate food waste and fight hunger.
            </p>
          </motion.div>
        </div>
      </section>

      {/* SDG Cards */}
      <section className="pb-24">
        <div className="page-container space-y-8">
          {SDGS.map((sdg, i) => (
            <motion.div
              key={sdg.num}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className={`glass rounded-3xl p-8 border ${sdg.border}`}
            >
              <div className="grid lg:grid-cols-3 gap-8">
                {/* Left: SDG Identity */}
                <div className="flex flex-col items-start">
                  <div className={`w-20 h-20 ${sdg.color} rounded-2xl flex items-center justify-center
                                   text-4xl font-black text-white font-display mb-4 shadow-lg`}>
                    {sdg.num}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-white mb-2">
                    SDG {sdg.num}: {sdg.title}
                  </h2>
                  <div className={`${sdg.bg} rounded-xl p-3 border ${sdg.border} text-sm ${sdg.textColor} mt-2`}>
                    <p className="font-semibold mb-1">UN Target:</p>
                    <p>{sdg.target}</p>
                  </div>
                  <div className="mt-4 glass p-3 rounded-xl">
                    <p className="text-xs text-gray-500 italic">"{sdg.stats}"</p>
                  </div>
                </div>

                {/* Right: How FoodBridge helps */}
                <div className="lg:col-span-2">
                  <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                    <sdg.icon className={`w-5 h-5 ${sdg.textColor}`} />
                    How FoodBridge AI Contributes
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {sdg.how.map((point, j) => (
                      <motion.div
                        key={j}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: j * 0.1 }}
                        className={`${sdg.bg} rounded-xl p-4 border ${sdg.border}`}
                      >
                        <div className={`w-6 h-6 ${sdg.color} rounded-full flex items-center justify-center
                                          text-white text-xs font-bold mb-2`}>
                          {j + 1}
                        </div>
                        <p className="text-gray-300 text-sm">{point}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="pb-24">
        <div className="page-container text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass rounded-3xl p-12 border border-primary-500/20"
          >
            <h2 className="font-display text-3xl font-bold text-white mb-4">
              Be Part of the Solution
            </h2>
            <p className="text-gray-400 mb-8 max-w-lg mx-auto">
              Every meal shared through FoodBridge AI is a direct contribution to achieving
              the UN Sustainable Development Goals by 2030.
            </p>
            <Link to="/register" className="btn-primary px-8 py-4 text-base inline-flex items-center gap-2">
              Join FoodBridge AI <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
