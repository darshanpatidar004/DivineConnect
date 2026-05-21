'use client'

import { useState, useEffect } from 'react'
import { Navbar } from '@/components/shared/Navbar'
import { motion } from 'framer-motion'
import { Users, MessageCircle, Heart, Share2, Play, Volume2, Maximize } from 'lucide-react'
import Image from 'next/image'

export default function LiveDarshanPage() {
  const [viewerCount, setViewerCount] = useState(1240)
  const [messages] = useState([
    { id: 1, user: 'Rahul S.', text: 'Om Namah Shivaya! 🙏', color: 'text-saffron' },
    { id: 2, user: 'Priya M.', text: 'The darshan is beautiful today.', color: 'text-gold' },
    { id: 3, user: 'Amit K.', text: 'Jai Shree Krishna! ✨', color: 'text-blue-400' },
  ])

  useEffect(() => {
    const interval = setInterval(() => {
      setViewerCount(prev => prev + Math.floor(Math.random() * 5) - 2)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <main className="min-h-screen bg-temple-black overflow-hidden flex flex-col">
      <Navbar />
      
      <div className="flex-1 pt-20 flex flex-col lg:flex-row h-[calc(100vh-80px)]">
        {/* Video Player Section */}
        <div className="relative flex-1 bg-black overflow-hidden group">
          <Image 
            src="https://images.unsplash.com/photo-1590492211933-2a6285a85536?q=80&w=2070&auto=format&fit=crop" 
            alt="Live Darshan"
            fill
            className="object-cover opacity-80"
          />
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />
          
          {/* Overlay Info */}
          <div className="absolute top-8 left-8 flex items-center gap-4">
            <div className="px-3 py-1 bg-red-600 text-white text-[10px] font-bold rounded uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 bg-white rounded-full animate-pulse" /> LIVE
            </div>
            <div className="px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold rounded uppercase tracking-widest flex items-center gap-2">
              <Users className="h-3 w-3" /> {viewerCount.toLocaleString()} Viewers
            </div>
            <div className="text-white/80 text-sm font-bold tracking-tight">
              Kashi Vishwanath Temple • Varanasi
            </div>
          </div>

          {/* Player Controls */}
          <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6 text-white">
                <button className="hover:text-gold transition-colors"><Play className="h-6 w-6 fill-current" /></button>
                <button className="hover:text-gold transition-colors"><Volume2 className="h-6 w-6" /></button>
                <div className="text-xs font-bold uppercase tracking-widest opacity-60">Live Stream • 1080p</div>
              </div>
              <div className="flex items-center gap-4 text-white">
                <button className="hover:text-gold transition-colors"><Maximize className="h-5 w-5" /></button>
              </div>
            </div>
          </div>
          
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-white/20"
            >
              <Play className="h-24 w-24" />
            </motion.div>
          </div>
        </div>

        {/* Chat Sidebar */}
        <div className="w-full lg:w-96 bg-white/5 border-l border-gold/10 backdrop-blur-xl flex flex-col">
          <div className="p-6 border-b border-gold/10 flex items-center justify-between">
            <h3 className="text-ivory font-bold flex items-center gap-2 tracking-tight">
              <MessageCircle className="h-4 w-4 text-saffron" /> Spiritual Chat
            </h3>
            <button className="text-gold/40 hover:text-gold transition-colors">
              <Share2 className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 p-6 overflow-y-auto space-y-4 font-light">
            {messages.map((msg) => (
              <motion.div 
                key={msg.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white/5 p-4 rounded-2xl border border-gold/5"
              >
                <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${msg.color}`}>{msg.user}</p>
                <p className="text-ivory/80 text-sm leading-relaxed">{msg.text}</p>
              </motion.div>
            ))}
          </div>

          <div className="p-6 border-t border-gold/10 space-y-4">
            <div className="flex gap-2">
              <input 
                placeholder="Send a divine message..."
                className="flex-1 bg-white/5 border border-gold/10 rounded-xl px-4 py-3 text-sm text-ivory outline-none focus:border-gold/30 transition-all placeholder:text-gold/20"
              />
              <button className="p-3 rounded-xl bg-gold text-maroon hover:scale-105 transition-transform">
                <Heart className="h-5 w-5 fill-current" />
              </button>
            </div>
            <p className="text-[10px] text-center text-gold/20 uppercase tracking-[0.2em] font-bold">
              Maintaining Sanity & Sacredness
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
