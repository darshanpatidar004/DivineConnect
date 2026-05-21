'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Diya } from '@/components/spiritual/Diya'
import { Sparkles, Calendar, Video, MapPin } from 'lucide-react'
import { useRouter } from 'next/navigation'

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1544013583-9975b967919d?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1590492211933-2a6285a85536?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1597163860570-55734563a3d5?q=80&w=1974&auto=format&fit=crop'
]

interface Particle {
  id: number;
  initialY: number;
  animateY: number[];
  animateX: number;
  duration: number;
  delay: number;
  left: string;
}

export const CinematicHero = () => {
  const router = useRouter()
  const [currentImage, setCurrentImage] = useState(0)
  const [particles, setParticles] = useState<Particle[]>([])

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % HERO_IMAGES.length)
    }, 5000)
    
    // Generate random particles only on the client
    const newParticles = [...Array(20)].map((_, i) => ({
      id: i,
      initialY: Math.random() * 1000,
      animateY: [Math.random() * 1000, -100],
      animateX: Math.random() * 100,
      duration: Math.random() * 10 + 5,
      delay: Math.random() * 5,
      left: `${Math.random() * 100}%`
    }))
    
    Promise.resolve().then(() => setParticles(newParticles))

    return () => clearInterval(timer)
  }, [])

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-temple-black">
      {/* Background Cinematic Overlay */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentImage}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 0.3, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            className="absolute inset-0 bg-cover bg-center mix-blend-overlay"
            style={{ backgroundImage: `url('${HERO_IMAGES[currentImage]}')` }}
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-temple-black/50 to-temple-black" />
      </div>

      {/* Floating Particles (Simplified) */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: p.initialY }}
            animate={{
              opacity: [0, 0.5, 0],
              y: p.animateY,
              x: p.animateX,
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: "linear",
              delay: p.delay
            }}
            className="absolute w-1 h-1 bg-gold rounded-full"
            style={{ left: p.left }}
          />
        ))}
      </div>

      <div className="container relative z-10 px-4 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="mb-8"
        >
          <Diya />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="text-5xl md:text-9xl font-bold mb-6 tracking-tighter"
        >
          <span className="text-ivory">Divine</span>
          <span className="bg-gradient-to-r from-saffron to-gold bg-clip-text text-transparent">Connect</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="text-gold/80 text-xl md:text-3xl mb-12 max-w-3xl font-light italic leading-relaxed"
        >
          &quot;Experience the sacred, anytime, anywhere. Your portal to spiritual enlightenment and divine grace.&quot;
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="flex flex-wrap justify-center gap-6"
        >
          <Button onClick={() => router.push('/temples')} size="lg" className="h-20 px-12 text-xl gold-gradient border-none hover:scale-105 transition-all duration-500 rounded-3xl text-maroon font-black uppercase tracking-[0.2em] shadow-[0_0_50px_rgba(255,153,51,0.3)]">
            <Calendar className="mr-3 h-6 w-6" />
            Book Puja
          </Button>
          <Button onClick={() => router.push('/live')} size="lg" variant="outline" className="h-20 px-12 text-xl border-gold/30 text-gold hover:bg-gold/10 hover:scale-105 transition-all duration-500 rounded-3xl backdrop-blur-md font-bold uppercase tracking-widest">
            <Video className="mr-3 h-6 w-6" />
            Live Darshan
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2, delay: 1 }}
          className="mt-24 flex flex-wrap justify-center gap-12 text-gold/40 text-xs font-bold uppercase tracking-[0.3em]"
        >
          <span className="flex items-center gap-3"><Sparkles className="h-4 w-4 text-saffron" /> Trusted Pandits</span>
          <span className="flex items-center gap-3"><MapPin className="h-4 w-4 text-saffron" /> 1000+ Temples</span>
          <span className="flex items-center gap-3"><Video className="h-4 w-4 text-saffron" /> Live Events</span>
        </motion.div>
      </div>

      {/* Subtle Sanskrit Pattern Overlay */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')]" />
    </section>
  )
}
