'use client'

import { useState, useEffect } from 'react'
import { Navbar } from '@/components/shared/Navbar'
import { motion } from 'framer-motion'
import { Clock, MapPin, Sparkles, Star, UserCheck, Search } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

interface Puja {
  id: string;
  title: string;
  description: string;
  duration: number;
  basePrice: number;
  temple: {
    id: string;
    name: string;
    location: string;
  };
}

interface RecommendedPandit {
  id: string;
  name: string;
  rating: number;
  expertise: string[];
}

const MOCK_PUJAS: Puja[] = [
  {
    id: '1',
    title: 'Maha Mrityunjaya Puja',
    description: 'A powerful healing ritual dedicated to Lord Shiva for health and longevity.',
    duration: 120,
    basePrice: 5100,
    temple: { id: 't1', name: 'Kashi Vishwanath', location: 'Varanasi' }
  },
  {
    id: '2',
    title: 'Ganesh Chaturthi Puja',
    description: 'Sacred ritual to invoke Lord Ganesha for new beginnings and removing obstacles.',
    duration: 90,
    basePrice: 2100,
    temple: { id: 't2', name: 'Siddhivinayak Temple', location: 'Mumbai' }
  }
]

const MOCK_RECOMMENDED_PANDITS: RecommendedPandit[] = [
  { id: '1', name: 'Acharya Sharma', rating: 4.9, expertise: ['Vedic Astrology', 'Havan'] },
  { id: '2', name: 'Pandit Krishna Kant', rating: 4.8, expertise: ['Puranic Expert', 'Marriage'] },
]

export default function PujasPage() {
  const [pujas, setPujas] = useState<Puja[]>([])
  const [filteredPujas, setFilteredPujas] = useState<Puja[]>([])
  const [loading, setLoading] = useState(true)
  const [searchPlace, setSearchPlace] = useState('')

  useEffect(() => {
    fetch('http://localhost:8000/api/v1/temples/pujas/all')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch')
        return res.json()
      })
      .then(data => {
        const result = (Array.isArray(data) && data.length > 0) ? data : MOCK_PUJAS
        setPujas(result)
        setFilteredPujas(result)
        setLoading(false)
      })
      .catch(() => {
        console.warn('Backend offline, using mock pujas data')
        setPujas(MOCK_PUJAS)
        setFilteredPujas(MOCK_PUJAS)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    const filtered = pujas.filter(p => 
      p.temple?.location.toLowerCase().includes(searchPlace.toLowerCase()) ||
      p.title.toLowerCase().includes(searchPlace.toLowerCase()) ||
      p.temple?.name.toLowerCase().includes(searchPlace.toLowerCase())
    )
    setFilteredPujas(filtered)
  }, [searchPlace, pujas])

  return (
    <main className="min-h-screen bg-temple-black">
      <Navbar />
      
      {/* Header */}
      <div className="pt-32 pb-12 container mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-saffron/10 border border-saffron/20 text-saffron text-xs font-bold uppercase tracking-[0.2em] mb-6"
        >
          <Sparkles className="h-3 w-3" /> Sacred Ceremonies
        </motion.div>
        <h1 className="text-5xl md:text-7xl font-bold text-ivory mb-6 tracking-tighter">
          Divine <span className="bg-gradient-to-r from-saffron to-gold bg-clip-text text-transparent">Rituals</span>
        </h1>
        <p className="text-gold/40 text-xl max-w-2xl mx-auto font-light mb-12">
          Experience the power of Vedic traditions through our curated list of sacred pujas and ceremonies.
        </p>

        {/* Search by Place */}
        <div className="max-w-xl mx-auto relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gold/40 group-focus-within:text-gold transition-colors h-5 w-5" />
          <input 
            type="text" 
            placeholder="Search by Ritual, Place or Temple..." 
            className="w-full h-16 pl-16 pr-6 rounded-2xl bg-white/5 border border-gold/10 focus:border-gold/30 outline-none text-ivory placeholder:text-gold/20 transition-all"
            value={searchPlace}
            onChange={(e) => setSearchPlace(e.target.value)}
          />
        </div>
      </div>

      {/* Puja Grid */}
      <div className="container mx-auto px-6 pb-24">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 rounded-[2.5rem] bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-24">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPujas.map((puja, i) => (
                <motion.div
                  key={puja.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="group relative bg-white/5 border border-gold/10 rounded-[2.5rem] overflow-hidden hover:bg-white/10 transition-all p-8 flex flex-col justify-between"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 blur-3xl rounded-full -mr-12 -mt-12 group-hover:bg-gold/10 transition-colors" />
                  
                  <div>
                    <div className="flex justify-between items-start mb-6 relative">
                      <div className="p-3 rounded-2xl bg-saffron/10 text-saffron">
                        <Sparkles className="h-6 w-6" />
                      </div>
                      <div className="text-3xl font-bold text-gold font-serif">₹{puja.basePrice}</div>
                    </div>
                    
                    <h3 className="text-2xl font-bold text-ivory mb-2 group-hover:text-saffron transition-colors relative">{puja.title}</h3>
                    <p className="text-gold/40 text-sm font-light mb-6 line-clamp-2 leading-relaxed italic relative">
                      &quot;{puja.description}&quot;
                    </p>

                    <div className="space-y-3 mb-8 relative">
                      <div className="flex items-center gap-3 text-gold/60 text-[10px] font-bold uppercase tracking-widest">
                        <Clock className="h-4 w-4" /> {puja.duration} Minutes
                      </div>
                      <div className="flex items-center gap-3 text-gold/60 text-[10px] font-bold uppercase tracking-widest">
                        <MapPin className="h-4 w-4" /> {puja.temple?.name}
                      </div>
                    </div>
                  </div>

                  <Link 
                    href={`/temples/${puja.temple?.id}`} 
                    className="block w-full text-center py-4 rounded-2xl gold-gradient text-maroon font-bold uppercase tracking-widest text-xs divine-glow hover:scale-[1.02] transition-transform relative"
                  >
                    Book Ritual
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Recommended Pandits Section */}
            <section className="bg-white/5 border border-gold/10 rounded-[3rem] p-12 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-gold/5 blur-[100px] rounded-full -mr-48 -mt-48" />
              
              <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
                <div className="max-w-md text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/20 text-gold text-[10px] font-bold uppercase tracking-widest mb-4">
                    <UserCheck className="h-3 w-3" /> Recommended Experts
                  </div>
                  <h2 className="text-4xl font-bold text-ivory mb-4 tracking-tight">Meet Our <span className="text-gold">Top Scholars</span></h2>
                  <p className="text-gold/40 text-lg font-light leading-relaxed">
                    Highly rated Vedic practitioners specializing in these sacred rituals.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full lg:max-w-2xl">
                  {MOCK_RECOMMENDED_PANDITS.map((p) => (
                    <Link key={p.id} href={`/pandits/${p.id}`}>
                      <div className="p-6 rounded-2xl bg-white/5 border border-gold/10 hover:border-gold/30 transition-all flex items-center gap-4 group">
                        <div className="w-16 h-16 rounded-xl overflow-hidden relative border border-gold/20">
                          <Image src="https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?q=80&w=1974&auto=format&fit=crop" alt={p.name} fill className="object-cover" />
                        </div>
                        <div>
                          <h4 className="font-bold text-ivory group-hover:text-gold transition-colors">{p.name}</h4>
                          <div className="flex items-center gap-1 text-xs text-gold font-bold mt-1">
                            <Star className="h-3 w-3 fill-gold" /> {p.rating}
                          </div>
                          <p className="text-[10px] text-gold/40 uppercase mt-1 font-medium">{p.expertise.slice(0, 2).join(', ')}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  )
}
