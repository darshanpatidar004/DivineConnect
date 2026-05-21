'use client'

import { useState, useEffect } from 'react'
import { Navbar } from '@/components/shared/Navbar'
import { motion } from 'framer-motion'
import { Languages, Briefcase, Award, MapPin, Search, Star } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

interface Pandit {
  id: string;
  name: string;
  role: string;
  rating: number;
  location: string;
  profile: {
    expertise: string[];
    languages: string[];
    bio: string;
    hourlyRate: number;
    appointmentFee: number;
    isVerified: boolean;
    experience: number;
    avatarUrl: string;
  } | null;
}

const MOCK_PANDITS: Pandit[] = [
  {
    id: '1',
    name: 'Acharya Sharma',
    role: 'Vedic Scholar',
    rating: 4.9,
    location: 'Varanasi',
    profile: {
      expertise: ['Vedic Astrology', 'Havan', 'Griha Pravesh'],
      languages: ['Sanskrit', 'Hindi', 'English'],
      bio: 'Over 20 years of experience in performing sacred Vedic rituals.',
      hourlyRate: 1500,
      appointmentFee: 501,
      isVerified: true,
      experience: 25,
      avatarUrl: 'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?q=80&w=1974&auto=format&fit=crop'
    }
  },
  {
    id: '2',
    name: 'Pandit Krishna Kant',
    role: 'Puranic Expert',
    rating: 4.8,
    location: 'Mathura',
    profile: {
      expertise: ['Bhagwat Katha', 'Marriage Rituals'],
      languages: ['Hindi', 'Gujarati'],
      bio: 'Renowned scholar specializing in Puranic scriptures and family rituals.',
      hourlyRate: 1200,
      appointmentFee: 351,
      isVerified: true,
      experience: 20,
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1976&auto=format&fit=crop'
    }
  },
  {
    id: '3',
    name: 'Shastri Ram Das',
    role: 'Ritual Specialist',
    rating: 4.7,
    location: 'Haridwar',
    profile: {
      expertise: ['Ganga Aarti', 'Pitru Dosh'],
      languages: ['Hindi', 'Sanskrit'],
      bio: 'Expert in riverside rituals and ancestral ceremonies.',
      hourlyRate: 1000,
      appointmentFee: 251,
      isVerified: true,
      experience: 15,
      avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1974&auto=format&fit=crop'
    }
  }
]

export default function PanditsPage() {
  const [pandits, setPandits] = useState<Pandit[]>([])
  const [filteredPandits, setFilteredPandits] = useState<Pandit[]>([])
  const [loading, setLoading] = useState(true)
  const [searchPlace, setSearchPlace] = useState('')

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/pandits`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch')
        return res.json()
      })
      .then(data => {
        const result = (Array.isArray(data) && data.length > 0) ? data : MOCK_PANDITS
        setPandits(result)
        setFilteredPandits(result)
        setLoading(false)
      })
      .catch(() => {
        console.warn('Backend offline, using mock pandits data')
        setPandits(MOCK_PANDITS)
        setFilteredPandits(MOCK_PANDITS)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    const filtered = pandits.filter(p => 
      (p.location || '').toLowerCase().includes(searchPlace.toLowerCase())
    )
    setFilteredPandits(filtered)
  }, [searchPlace, pandits])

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
          Spiritual Scholars
        </motion.div>
        <h1 className="text-5xl md:text-7xl font-bold text-ivory mb-6 tracking-tight">
          Verified <span className="bg-gradient-to-r from-saffron to-gold bg-clip-text text-transparent">Pandit Ji</span>
        </h1>
        <p className="text-gold/40 text-xl max-w-2xl mx-auto font-light mb-12">
          Connect with highly qualified Vedic scholars for personalized rituals and spiritual guidance.
        </p>

        {/* Search by Place */}
        <div className="max-w-xl mx-auto relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gold/40 group-focus-within:text-gold transition-colors h-5 w-5" />
          <input 
            type="text" 
            placeholder="Search Pandit by Place (e.g. Varanasi, Mathura)..." 
            className="w-full h-16 pl-16 pr-6 rounded-2xl bg-white/5 border border-gold/10 focus:border-gold/30 outline-none text-ivory placeholder:text-gold/20 transition-all"
            value={searchPlace}
            onChange={(e) => setSearchPlace(e.target.value)}
          />
        </div>
      </div>

      {/* Pandit Grid */}
      <div className="container mx-auto px-6 pb-24">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-64 rounded-3xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredPandits.map((pandit, i) => (
              <motion.div
                key={pandit.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group relative flex flex-col md:flex-row bg-white/5 border border-gold/10 rounded-[2.5rem] overflow-hidden hover:bg-white/10 transition-all p-4"
              >
                <div className="w-full md:w-56 h-72 md:h-full rounded-[2rem] overflow-hidden relative">
                  <Image 
                    src={pandit.profile?.avatarUrl || "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?q=80&w=1974&auto=format&fit=crop"} 
                    alt={pandit.name} 
                    fill 
                    className="object-cover group-hover:scale-110 transition-transform duration-500" 
                  />
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-temple-black/60 backdrop-blur-md border border-gold/20 text-gold text-[10px] font-bold uppercase flex items-center gap-1">
                    <Star className="h-3 w-3 fill-gold" /> {pandit.rating}
                  </div>
                </div>
                
                <div className="flex-1 p-6 flex flex-col justify-center">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-ivory">{pandit.name}</h3>
                      <div className="flex items-center gap-1 text-gold/40 text-[10px] font-bold uppercase tracking-widest mt-1">
                        <MapPin className="h-3 w-3" /> {pandit.location}
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className="text-2xl font-bold text-saffron font-serif">₹{pandit.profile?.appointmentFee || 0}</div>
                      <div className="text-[10px] uppercase font-bold text-gold/40">Fee</div>
                    </div>
                  </div>

                  <div className="space-y-3 mb-8">
                    <div className="flex items-center gap-3 text-gold/60 text-sm">
                      <Briefcase className="h-4 w-4" /> {pandit.profile?.experience || '15'}+ Years Experience
                    </div>
                    <div className="flex items-center gap-3 text-gold/60 text-sm">
                      <Award className="h-4 w-4" /> {pandit.profile?.expertise?.join(', ') || 'Vedic Rituals'}
                    </div>
                    <div className="flex items-center gap-3 text-gold/60 text-sm">
                      <Languages className="h-4 w-4" /> {pandit.profile?.languages?.join(', ') || 'Hindi'}
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Link href={`/pandits/${pandit.id}`} className="flex-1 text-center py-4 rounded-2xl gold-gradient text-maroon font-bold uppercase tracking-widest text-xs divine-glow hover:scale-[1.02] transition-transform">
                      Book Now
                    </Link>
                    <Link href={`/pandits/${pandit.id}`} className="px-6 py-4 rounded-2xl border border-gold/20 text-gold hover:bg-gold/10 transition-all text-xs font-bold uppercase tracking-widest flex items-center">
                      Profile
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

