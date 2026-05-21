'use client'

import { useState, useEffect, use } from 'react'
import { Navbar } from '@/components/shared/Navbar'
import { motion } from 'framer-motion'
import { MapPin, Clock, History, Star, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Image from 'next/image'

interface Puja {
  id: string;
  title: string;
  description: string;
  duration: number;
  basePrice: number;
}

interface Pandit {
  id: string;
  name: string;
  profile: {
    expertise: string[];
    languages: string[];
    bio: string;
    appointmentFee: number;
  };
}

interface Temple {
  id: string;
  name: string;
  category: string;
  location: string;
  images: string[];
  description: string;
  history: string;
  timings: string;
  pujas: Puja[];
  pandits: Pandit[];
}

const MOCK_TEMPLE: Temple = {
  id: '1',
  name: 'Kashi Vishwanath',
  category: 'Shiva',
  location: 'Varanasi, Uttar Pradesh',
  images: [
    'https://images.unsplash.com/photo-1590492211933-2a6285a85536?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1597163860570-55734563a3d5?q=80&w=1974&auto=format&fit=crop'
  ],
  description: 'One of the most famous Hindu temples dedicated to Lord Shiva. It is located in Varanasi, Uttar Pradesh, India. The temple stands on the western bank of the holy river Ganga.',
  history: 'The temple has been mentioned in the Puranas including the Kashi Khanda of Skanda Purana. It has been destroyed and rebuilt several times in history.',
  timings: '4:00 AM - 11:00 PM',
  pujas: [
    { id: 'p1', title: 'Mangala Aarti', description: 'Early morning auspicious ritual.', duration: 60, basePrice: 500 },
    { id: 'p2', title: 'Rudrabhishek', description: 'Special worship of Lord Shiva.', duration: 90, basePrice: 2100 }
  ],
  pandits: [
    { id: 'pa1', name: 'Acharya Sharma', profile: { expertise: ['Vedic Rituals'], languages: ['Hindi', 'Sanskrit'], bio: 'Senior Priest', appointmentFee: 501 } }
  ]
}

export default function TempleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [temple, setTemple] = useState<Temple | null>(null)
  const [loading, setLoading] = useState(true)
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'booking' | 'success'>('idle')
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/temples/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Temple not found')
        return res.json()
      })
      .then(data => {
        setTemple(data || MOCK_TEMPLE)
        setLoading(false)
      })
      .catch(() => {
        console.warn('Backend offline, using mock temple data')
        setTemple(MOCK_TEMPLE)
        setLoading(false)
      })
  }, [id])

  const handleBook = (type: 'temple' | 'puja' | 'pandit', itemId?: string) => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login to book a visit');
      return;
    }

    setBookingStatus('booking')
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/bookings`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        userId: JSON.parse(localStorage.getItem('user') || '{}').id,
        templeId: id,
        pujaId: type === 'puja' ? itemId : undefined,
        panditId: type === 'pandit' ? itemId : undefined,
        date: new Date().toISOString(),
      })
    })
    .then(async res => {
      if (!res.ok) {
        if (res.status === 401) {
          alert('Your session has expired. Please log in again.');
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          window.location.href = '/login';
          return;
        }
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Booking failed');
      }
      return res.json()
    })
    .then(() => {
      setTimeout(() => setBookingStatus('success'), 1500)
    })
    .catch(err => {
      console.error('Error booking:', err)
      setBookingStatus('idle')
    })
  }

  if (loading) return <div className="min-h-screen bg-temple-black flex items-center justify-center text-gold font-bold uppercase tracking-widest">Loading Sacred Data...</div>
  if (!temple) return <div className="min-h-screen bg-temple-black flex items-center justify-center text-red-500 font-bold uppercase tracking-widest">Temple Not Found</div>

  return (
    <main className="min-h-screen bg-ivory">
      <Navbar />
      
      {/* Hero Header */}
      <div className="relative h-[70vh] min-h-[500px] overflow-hidden">
        <motion.div
          key={activeImage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full h-full relative"
        >
          <Image 
            src={temple.images?.[activeImage] || 'https://images.unsplash.com/photo-1544013583-9975b967919d?q=80&w=2070&auto=format&fit=crop'} 
            alt={temple.name} 
            fill
            className="object-cover" 
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-temple-black via-temple-black/40 to-transparent" />
        
        {/* Image Gallery Thumbnails */}
        <div className="absolute bottom-32 right-12 flex gap-4">
          {temple.images?.map((img, idx) => (
            <button 
              key={idx}
              onClick={() => setActiveImage(idx)}
              className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all relative ${activeImage === idx ? 'border-saffron scale-110 shadow-lg' : 'border-white/20 opacity-60 hover:opacity-100'}`}
            >
              <Image src={img} alt={`View ${idx + 1}`} fill className="object-cover" />
            </button>
          ))}
        </div>

        <div className="absolute bottom-12 left-0 right-0 container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="px-4 py-1 rounded-full bg-saffron text-ivory text-xs font-bold uppercase tracking-widest mb-4 inline-block">
              {temple.category} Temple
            </span>
            <h1 className="text-5xl md:text-8xl font-bold text-ivory mb-4 tracking-tighter drop-shadow-2xl">{temple.name}</h1>
            <div className="flex items-center gap-2 text-gold/80 text-xl font-light tracking-wide">
              <MapPin className="h-5 w-5" /> {temple.location}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-3 gap-16">
        <div className="lg:col-span-2 space-y-20">
          <section>
            <h2 className="text-4xl font-bold text-temple-black mb-8 flex items-center gap-3 tracking-tight">
              <Star className="text-saffron h-8 w-8" /> Divine Essence
            </h2>
            <p className="text-gray-600 text-2xl leading-relaxed font-light">{temple.description}</p>
          </section>

          {temple.history && (
            <section>
              <h2 className="text-3xl font-bold text-temple-black mb-8 flex items-center gap-3 tracking-tight">
                <History className="text-saffron h-7 w-7" /> Sacred History
              </h2>
              <div className="relative">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-saffron/20 rounded-full" />
                <p className="text-gray-600 text-xl leading-relaxed italic pl-8 py-2">
                  {temple.history}
                </p>
              </div>
            </section>
          )}

          <section>
            <h2 className="text-3xl font-bold text-temple-black mb-8 tracking-tight">Sacred Rituals (Pujas)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {temple.pujas.map(puja => (
                <div key={puja.id} className="p-8 rounded-[2.5rem] border border-gold/10 bg-white shadow-sm flex flex-col justify-between group hover:border-saffron/30 transition-all hover:shadow-2xl">
                  <div className="mb-8">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="text-2xl font-bold text-temple-black">{puja.title}</h4>
                      <div className="text-2xl font-bold text-saffron font-serif">₹{puja.basePrice}</div>
                    </div>
                    <p className="text-lg text-gray-500 font-light line-clamp-2">{puja.description}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-gold/60">
                      <Clock className="h-4 w-4" /> {puja.duration} Minutes
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={() => handleBook('puja', puja.id)}
                      className="rounded-full border-saffron text-saffron hover:bg-saffron hover:text-white"
                    >
                      Book Now
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {temple.pandits && temple.pandits.length > 0 && (
            <section>
              <h2 className="text-3xl font-bold text-temple-black mb-8 tracking-tight">In-House Pandits</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {temple.pandits.map(pandit => (
                  <div key={pandit.id} className="p-8 rounded-[2.5rem] border border-gold/10 bg-white shadow-sm flex flex-col group hover:border-gold/30 transition-all hover:shadow-2xl">
                    <div className="flex items-center gap-6 mb-6">
                      <div className="w-20 h-20 rounded-full bg-saffron/10 flex items-center justify-center text-saffron font-bold text-2xl">
                        {pandit.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-temple-black">{pandit.name}</h4>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {pandit.profile?.expertise?.map(exp => (
                            <span key={exp} className="px-3 py-1 bg-ivory text-[10px] font-bold uppercase tracking-wider text-gold border border-gold/20 rounded-full">
                              {exp}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-500 font-light mb-8 flex-grow">{pandit.profile.bio}</p>
                    <div className="flex items-center justify-between pt-6 border-t border-gold/5">
                      <div>
                        <p className="text-[10px] uppercase font-bold text-gray-400">Appointment Fee</p>
                        <p className="text-xl font-bold text-saffron font-serif">₹{pandit.profile.appointmentFee}</p>
                      </div>
                      <Button 
                        onClick={() => handleBook('pandit', pandit.id)}
                        className="rounded-full bg-temple-black text-gold hover:bg-gold hover:text-temple-black"
                      >
                        Connect Now
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-32 p-10 rounded-[3rem] bg-temple-black text-ivory border border-gold/10 divine-glow shadow-2xl overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full -mr-16 -mt-16 blur-3xl" />
            <h3 className="text-3xl font-bold mb-8 relative">Plan Your Visit</h3>
            <div className="space-y-8 mb-12 relative">
              <div className="flex items-center gap-6 p-4 rounded-2xl bg-white/5 border border-white/10">
                <Clock className="h-6 w-6 text-gold" />
                <div>
                  <p className="text-xs uppercase tracking-widest font-bold text-gold/60">Timings</p>
                  <p className="text-ivory font-medium text-lg">{temple.timings}</p>
                </div>
              </div>
              <div className="flex items-center gap-6 p-4 rounded-2xl bg-white/5 border border-white/10">
                <CheckCircle2 className="h-6 w-6 text-green-500" />
                <div>
                  <p className="text-xs uppercase tracking-widest font-bold text-gold/60">Status</p>
                  <p className="text-ivory font-medium text-lg">Open to Devotees</p>
                </div>
              </div>
            </div>

            {bookingStatus === 'success' ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }} 
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 rounded-3xl bg-green-500/10 border border-green-500/20 text-green-500 text-center"
              >
                <CheckCircle2 className="h-12 w-12 mx-auto mb-4" />
                <p className="text-xl font-bold mb-2">Booking Confirmed!</p>
                <p className="text-sm opacity-80">Your divine appointment is set. Check your email for details.</p>
              </motion.div>
            ) : (
              <Button 
                onClick={() => handleBook('temple')}
                disabled={bookingStatus === 'booking'}
                className="w-full h-20 rounded-3xl gold-gradient text-maroon font-black text-xl uppercase tracking-[0.2em] shadow-lg hover:scale-[1.02] transition-transform"
              >
                {bookingStatus === 'booking' ? 'Processing...' : 'Book Visit'}
              </Button>
            )}
            
            <div className="mt-8 pt-8 border-t border-white/5 text-center">
              <p className="text-gold/40 text-[11px] leading-relaxed italic">
                &quot;May your journey be filled with divine light and peace.&quot;
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
