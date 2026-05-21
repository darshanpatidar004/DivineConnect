'use client'

import { useState, useEffect } from 'react'
import { Navbar } from '@/components/shared/Navbar'
import { CinematicHero } from '@/components/shared/CinematicHero'
import { TempleCategories } from '@/components/shared/TempleCategories'
import { SpiritualAssistant } from '@/components/shared/SpiritualAssistant'
import { Sparkles, Star, Users, ShieldCheck, Activity } from 'lucide-react'

export default function Home() {
  const [backendStatus, setBackendStatus] = useState<'loading' | 'online' | 'offline'>('loading')

  useEffect(() => {
    fetch('http://localhost:8000/api/v1/health')
      .then(res => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then(() => setBackendStatus('online'))
      .catch(() => {
        // Quietly set to offline if backend is not reachable
        setBackendStatus('offline')
      })
  }, [])

  return (
    <main className="min-h-screen bg-temple-black">
      {/* Backend Status Indicator */}
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-md border border-gold/10 rounded-full text-xs">
        <Activity className={`h-3 w-3 ${backendStatus === 'online' ? 'text-green-500' : 'text-red-500'}`} />
        <span className="text-gold/60 uppercase tracking-widest font-bold">
          System: {backendStatus}
        </span>
      </div>

      <Navbar />
      <CinematicHero />
      <TempleCategories />
      <SpiritualAssistant />

      {/* Trust Section */}
      <section className="py-20 bg-temple-black text-ivory">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {[
              { icon: ShieldCheck, title: 'Verified Pandits', desc: 'Handpicked and verified scholars for your sacred rituals.' },
              { icon: Star, title: 'Premium Experience', desc: 'High-quality live darshan and personalized puja services.' },
              { icon: Users, title: 'Global Community', desc: 'Join millions of devotees across the globe in worship.' },
              { icon: Sparkles, title: 'Divine Tradition', desc: 'Preserving Vedic authenticity in every ceremony.' },
            ].map((feature, i) => (
              <div key={i} className="flex flex-col items-center text-center group">
                <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform text-gold">
                  <feature.icon className="h-8 w-8" />
                </div>
                <h4 className="text-xl font-bold mb-3 tracking-tight">{feature.title}</h4>
                <p className="text-gold/60 font-light leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer (Simple Version) */}
      <footer className="py-12 border-t border-gold/10 bg-temple-black">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-2xl font-bold tracking-tighter">
            <span className="text-ivory">Divine</span>
            <span className="text-saffron">Connect</span>
          </div>
          <div className="text-gold/40 text-sm font-light">
            © 2026 DivineConnect. All Sacred Rights Reserved.
          </div>
          <div className="flex gap-6 text-gold/60 text-sm">
            <a href="#" className="hover:text-gold transition-colors">Privacy</a>
            <a href="#" className="hover:text-gold transition-colors">Terms</a>
            <a href="#" className="hover:text-gold transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </main>
  )
}
