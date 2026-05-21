'use client'

import { useState, useEffect } from 'react'
import { Navbar } from '@/components/shared/Navbar'
import { motion } from 'framer-motion'
import { MapPin, Search, Sparkles } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

interface Temple {
  id: string;
  name: string;
  category: string;
  location: string;
  images: string[];
  description: string;
}

const MOCK_TEMPLES: Temple[] = [
  {
    id: '1',
    name: 'Kashi Vishwanath',
    category: 'Shiva',
    location: 'Varanasi, UP',
    images: ['https://images.unsplash.com/photo-1590492211933-2a6285a85536?q=80&w=2070&auto=format&fit=crop'],
    description: 'One of the most famous Hindu temples dedicated to Lord Shiva.'
  },
  {
    id: '2',
    name: 'Meenakshi Temple',
    category: 'Devi',
    location: 'Madurai, Tamil Nadu',
    images: ['https://images.unsplash.com/photo-1583089892943-e02e5b017b6a?q=80&w=2070&auto=format&fit=crop'],
    description: 'A historic Hindu temple located on the southern bank of the Vaigai River.'
  }
]

export default function TemplesPage() {
  const [temples, setTemples] = useState<Temple[]>([])
  const [filteredTemples, setFilteredTemples] = useState<Temple[]>([])
  const [loading, setLoading] = useState(true)
  const [searchPlace, setSearchPlace] = useState('')

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/temples`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch')
        return res.json()
      })
      .then(data => {
        const result = (Array.isArray(data) && data.length > 0) ? data : MOCK_TEMPLES
        setTemples(result)
        setFilteredTemples(result)
        setLoading(false)
      })
      .catch(() => {
        console.warn('Backend offline, using mock temples data')
        setTemples(MOCK_TEMPLES)
        setFilteredTemples(MOCK_TEMPLES)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    const filtered = temples.filter(t => 
      t.location.toLowerCase().includes(searchPlace.toLowerCase()) ||
      t.name.toLowerCase().includes(searchPlace.toLowerCase()) ||
      t.category.toLowerCase().includes(searchPlace.toLowerCase())
    )
    setFilteredTemples(filtered)
  }, [searchPlace, temples])

  return (
    <main className="min-h-screen bg-temple-black">
      <Navbar />
      
      {/* Header */}
      <div className="pt-32 pb-12 container mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-block px-4 py-1 rounded-full bg-gold/10 border border-gold/20 text-gold text-xs font-bold uppercase tracking-[0.2em] mb-6"
        >
          Sacred Destinations
        </motion.div>
        <h1 className="text-5xl md:text-7xl font-bold text-ivory mb-6 tracking-tight">
          Explore <span className="bg-gradient-to-r from-saffron to-gold bg-clip-text text-transparent">Divine Realms</span>
        </h1>
        <p className="text-gold/40 text-xl max-w-2xl mx-auto font-light mb-12">
          Discover the world&apos;s most sacred temples and experience divine architecture and spirituality.
        </p>

        {/* Search by Place */}
        <div className="max-w-xl mx-auto relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gold/40 group-focus-within:text-gold transition-colors h-5 w-5" />
          <input 
            type="text" 
            placeholder="Search by Place, Temple or Deity..." 
            className="w-full h-16 pl-16 pr-6 rounded-2xl bg-white/5 border border-gold/10 focus:border-gold/30 outline-none text-ivory placeholder:text-gold/20 transition-all"
            value={searchPlace}
            onChange={(e) => setSearchPlace(e.target.value)}
          />
        </div>
      </div>

      {/* Temple Grid */}
      <div className="container mx-auto px-6 pb-24">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-96 rounded-3xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {filteredTemples.map((temple, i) => (
              <motion.div
                key={temple.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group relative bg-white/5 border border-gold/10 rounded-[2.5rem] overflow-hidden hover:bg-white/10 transition-all flex flex-col"
              >
                <div className="relative h-64 overflow-hidden">
                  <Image 
                    src={temple.images?.[0] || 'https://images.unsplash.com/photo-1544013583-9975b967919d?q=80&w=2070&auto=format&fit=crop'} 
                    alt={temple.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute top-4 left-4 px-4 py-1 rounded-full bg-saffron/90 text-ivory text-[10px] font-bold uppercase tracking-widest backdrop-blur-md">
                    {temple.category}
                  </div>
                </div>
                <div className="p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-2xl font-bold text-ivory tracking-tight group-hover:text-gold transition-colors">{temple.name}</h3>
                        <div className="flex items-center gap-1 text-gold/40 text-[10px] font-bold uppercase tracking-widest mt-1">
                          <MapPin className="h-3 w-3" /> {temple.location}
                        </div>
                      </div>
                    </div>
                    <p className="text-gold/60 text-sm leading-relaxed mb-8 line-clamp-2 font-light italic">
                      &quot;{temple.description}&quot;
                    </p>
                  </div>
                  <Link href={`/temples/${temple.id}`} className="block w-full text-center py-4 rounded-xl gold-gradient text-maroon font-bold uppercase tracking-widest text-xs divine-glow hover:scale-[1.02] transition-transform">
                    View Details
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
