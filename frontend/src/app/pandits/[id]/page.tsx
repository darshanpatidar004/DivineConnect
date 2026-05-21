'use client'

import { useState, useEffect, use } from 'react'
import { Navbar } from '@/components/shared/Navbar'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Languages, Award, CheckCircle2, MessageSquare, Video, MapPin, Briefcase, GraduationCap, Trophy, Phone, Globe, Lock, CreditCard, X, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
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
    qualification: string;
    achievements: string;
    lineage: string;
    phoneNumber: string;
    avatarUrl: string;
  } | null;
}

const MOCK_PANDIT: Pandit = {
  id: '1',
  name: 'Acharya Sharma',
  role: 'Vedic Scholar',
  rating: 4.9,
  location: 'Varanasi',
  profile: {
    expertise: ['Vedic Astrology', 'Havan', 'Griha Pravesh'],
    languages: ['Sanskrit', 'Hindi', 'English'],
    bio: 'Over 20 years of experience in performing sacred Vedic rituals. Specializing in complex planetary alignments and traditional homams.',
    hourlyRate: 1500,
    appointmentFee: 501,
    isVerified: true,
    experience: 25,
    qualification: 'Acharya, MA in Sanskrit',
    achievements: 'Veda Ratna Award 2022',
    lineage: 'Kashi Vishwanath Parampara',
    phoneNumber: '+91 98765 43210',
    avatarUrl: 'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?q=80&w=1974&auto=format&fit=crop'
  }
}

export default function PanditDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [pandit, setPandit] = useState<Pandit | null>(null)
  const [loading, setLoading] = useState(true)
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'booking' | 'success' | 'verifying'>('idle')
  const [unlocking, setUnlocking] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState<false | 'unlock' | 'book'>(false)

  const fetchPandit = async () => {
    const token = localStorage.getItem('token')
    const headers: any = {}
    if (token) headers['Authorization'] = `Bearer ${token}`

    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/pandits/${id}`, { headers })
      .then(res => {
        if (!res.ok) throw new Error('Pandit not found')
        return res.json()
      })
      .then(data => {
        setPandit(data || MOCK_PANDIT)
        setLoading(false)
      })
      .catch(() => {
        console.warn('Backend offline, using mock pandit data')
        setPandit(MOCK_PANDIT)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchPandit()
  }, [id])

  const [verifyingPayment, setVerifyingPayment] = useState<any | null>(null);

  const confirmPayment = async () => {
    if (!verifyingPayment) return;
    const token = localStorage.getItem('token');
    try {
      setBookingStatus('verifying');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/payments/confirm-manual?transactionId=${verifyingPayment.paymentId}&bookingId=${verifyingPayment.bookingId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        window.location.href = `/payment-status?txnId=${verifyingPayment.paymentId}&bookingId=${verifyingPayment.bookingId}`;
      } else {
        alert('Failed to verify payment manually');
      }
    } catch (err) {
      alert('Error verifying payment');
    } finally {
      setBookingStatus('idle');
    }
  };

  const executeUnlock = async (method: string = 'PhonePe') => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (!token || !user.id || !pandit) return;

    setUnlocking(true);
    setShowPaymentModal(false);

    try {
      // 1. Create a pending booking
      const bookRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: user.id,
          panditId: id,
          date: new Date().toISOString()
        })
      });
      if (!bookRes.ok) {
        if (bookRes.status === 401) {
          alert('Your session has expired or you are not logged in. Please log in again.');
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          window.location.href = '/login';
          return;
        }
        const errorData = await bookRes.json().catch(() => ({}));
        throw new Error(errorData.detail || errorData.error || 'Booking failed');
      }
      const booking = await bookRes.json();

      // 2. Initiate Real Payment
      const amount = pandit?.profile?.appointmentFee || 0;
      const initRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/payments/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          bookingId: booking.id,
          amount: amount,
          userId: user.id,
          method: method
        })
      });

      const initData = await initRes.json();
      if (initRes.ok && initData.upiIntent) {
        setVerifyingPayment({ paymentId: initData.paymentId, bookingId: initData.bookingId, upiIntent: initData.upiIntent });
      } else if (initRes.ok && initData.url) {
        window.location.href = initData.url;
      } else {
        throw new Error(initData.error || 'Failed to initiate payment');
      }

    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'Error during payment');
      setUnlocking(false);
    }
  };

  const executeBook = async (method: string = 'PhonePe') => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (!token || !user.id) return;

    setBookingStatus('booking');
    setShowPaymentModal(false);

    try {
      // 1. Create a pending booking
      const bookRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: user.id,
          panditId: id,
          date: new Date().toISOString()
        })
      });
      if (!bookRes.ok) {
        if (bookRes.status === 401) {
          alert('Your session has expired or you are not logged in. Please log in again.');
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          window.location.href = '/login';
          return;
        }
        const errorData = await bookRes.json().catch(() => ({}));
        throw new Error(errorData.detail || errorData.error || 'Booking failed');
      }
      const booking = await bookRes.json();

      // 2. Initiate Real Payment
      const amount = pandit?.profile?.hourlyRate || 0;
      const initRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/payments/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          bookingId: booking.id,
          amount: amount,
          userId: user.id,
          method: method
        })
      });

      const initData = await initRes.json();
      if (initRes.ok && initData.upiIntent) {
        setVerifyingPayment({ paymentId: initData.paymentId, bookingId: initData.bookingId, upiIntent: initData.upiIntent });
      } else if (initRes.ok && initData.url) {
        window.location.href = initData.url;
      } else {
        throw new Error(initData.error || 'Failed to initiate payment');
      }
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'Error during booking');
      setBookingStatus('idle');
    }
  };
  const handleUnlock = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login to unlock contact details');
      return;
    }
    setShowPaymentModal('unlock');
  };

  const handleBook = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login to book a slot');
      return;
    }
    setShowPaymentModal('book');
  };

  if (loading) return <div className="min-h-screen bg-temple-black flex items-center justify-center text-gold font-bold uppercase tracking-[0.2em]">Connecting with Scholar...</div>
  if (!pandit) return <div className="min-h-screen bg-temple-black flex items-center justify-center text-red-500 font-bold uppercase tracking-[0.2em]">Pandit Not Found</div>

  return (
    <main className="min-h-screen bg-temple-black text-ivory font-sans">
      <Navbar />
      
      <div className="pt-32 container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Profile Sidebar */}
          <div className="lg:col-span-4 space-y-8">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative aspect-square rounded-[3rem] overflow-hidden border-2 border-gold/20 divine-glow"
            >
              <Image 
                src={pandit.profile?.avatarUrl || "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?q=80&w=1974&auto=format&fit=crop"} 
                alt={pandit.name} 
                fill 
                className="w-full h-full object-cover" 
              />
              <div className="absolute top-6 right-6 px-4 py-2 rounded-2xl bg-gold text-maroon font-bold flex items-center gap-2 shadow-2xl">
                <Star className="h-4 w-4 fill-maroon" /> {pandit.rating}
              </div>
            </motion.div>

            <div className="p-8 rounded-[2rem] bg-white/5 border border-gold/10 space-y-6">
              <h3 className="text-xl font-bold border-b border-gold/10 pb-4 tracking-tight text-gold flex items-center gap-2">
                <Globe className="h-5 w-5" /> Sacred Profile
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-gold/60">
                  <MapPin className="h-5 w-5" />
                  <div>
                    <p className="text-[10px] uppercase tracking-widest font-black text-gold/40">Location</p>
                    <p className="text-ivory">{pandit.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-gold/60">
                  <Briefcase className="h-5 w-5" />
                  <div>
                    <p className="text-[10px] uppercase tracking-widest font-black text-gold/40">Experience</p>
                    <p className="text-ivory">{pandit.profile?.experience} Years</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-gold/60">
                  <Award className="h-5 w-5" />
                  <div>
                    <p className="text-[10px] uppercase tracking-widest font-black text-gold/40">Hourly Rate</p>
                    <p className="text-ivory font-serif text-lg">₹{pandit.profile?.hourlyRate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-gold/60">
                  <Languages className="h-5 w-5" />
                  <div>
                    <p className="text-[10px] uppercase tracking-widest font-black text-gold/40">Languages</p>
                    <p className="text-ivory">{pandit.profile?.languages?.join(', ')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-gold/60">
                  <CheckCircle2 className={`h-5 w-5 ${pandit.profile?.isVerified ? 'text-green-500' : 'text-gray-500'}`} />
                  <div>
                    <p className="text-[10px] uppercase tracking-widest font-black text-gold/40">Verification</p>
                    <p className="text-ivory">{pandit.profile?.isVerified ? 'Verified Scholar' : 'Pending Verification'}</p>
                  </div>
                </div>
              </div>
              
              {pandit.profile?.phoneNumber ? (
                <div className="pt-6 border-t border-gold/10">
                  <a href={`tel:${pandit.profile.phoneNumber}`} className="flex items-center justify-center gap-3 w-full py-4 rounded-xl gold-gradient text-maroon hover:scale-[1.02] transition-all font-bold text-xs uppercase tracking-widest">
                    <Phone className="h-4 w-4" /> {pandit.profile.phoneNumber}
                  </a>
                  <p className="text-[9px] text-center text-gold/40 mt-3 uppercase tracking-tighter">Verified Direct Line</p>
                </div>
              ) : (
                <div className="pt-6 border-t border-gold/10">
                  <button 
                    onClick={handleUnlock}
                    disabled={unlocking}
                    className="flex flex-col items-center justify-center gap-2 w-full py-6 rounded-2xl border border-gold/20 bg-gold/5 hover:bg-gold/10 transition-all group"
                  >
                    <div className="flex items-center gap-2 text-gold font-bold text-xs uppercase tracking-widest">
                      <Lock className="h-4 w-4" /> {unlocking ? 'Unlocking...' : 'Unlock Contact'}
                    </div>
                    <p className="text-[10px] text-gold/40 font-medium">Consultancy Fee: ₹{pandit.profile?.appointmentFee}</p>
                  </button>
                  <p className="text-[9px] text-center text-gold/20 mt-3 uppercase tracking-widest font-bold flex items-center justify-center gap-1">
                    <ShieldCheck className="h-3 w-3" /> Secure Payment
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-8 space-y-12">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tighter text-center md:text-left">{pandit.name}</h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-3 mb-8">
                {pandit.profile?.expertise?.map(exp => (
                  <span key={exp} className="px-4 md:px-5 py-2 rounded-xl bg-gold/10 border border-gold/20 text-gold text-[10px] md:text-xs font-bold uppercase tracking-widest">
                    {exp}
                  </span>
                ))}
              </div>
              <div className="relative">
                <div className="absolute -left-4 top-0 bottom-0 w-1 bg-gold/20 rounded-full hidden md:block" />
                <p className="text-gold/60 text-lg md:text-2xl font-light leading-relaxed italic md:pl-6 text-center md:text-left">
                  &quot;{pandit.profile?.bio}&quot;
                </p>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
              <section className="p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-white/5 border border-gold/10 space-y-4">
                <h3 className="text-lg md:text-xl font-bold text-gold flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" /> Qualifications
                </h3>
                <p className="text-ivory/80 font-light leading-relaxed text-sm md:text-base">
                  {pandit.profile?.qualification || "Vedic Scholar & Priest"}
                </p>
              </section>

              <section className="p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-white/5 border border-gold/10 space-y-4">
                <h3 className="text-lg md:text-xl font-bold text-gold flex items-center gap-2">
                  <Trophy className="h-5 w-5" /> Achievements
                </h3>
                <p className="text-ivory/80 font-light leading-relaxed text-sm md:text-base">
                  {pandit.profile?.achievements || "Multiple spiritual accolades and recognitions."}
                </p>
              </section>
            </div>

            <section className="p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-gold/5 border border-gold/10 space-y-4">
              <h3 className="text-[10px] md:text-xs font-bold text-gold flex items-center gap-2 uppercase tracking-widest">
                Spiritual Lineage & Tradition
              </h3>
              <p className="text-gold/60 text-lg md:text-xl font-serif italic text-center md:text-left">
                {pandit.profile?.lineage || "Preserving ancient Vedic traditions."}
              </p>
            </section>

            <section className="space-y-6 md:space-y-8">
              <h2 className="text-2xl md:text-3xl font-bold border-b border-gold/10 pb-4 tracking-tight">Consultation Options</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                {[
                  { icon: Video, title: 'Live Video Puja', desc: 'Perform sacred rituals virtually via high-quality video stream.' },
                  { icon: MessageSquare, title: 'In-Person Guidance', desc: 'Invite Pandit Ji for physical rituals at your home or temple.' },
                ].map((option, i) => (
                  <div key={i} className="p-8 md:p-10 rounded-[2rem] md:rounded-[2.5rem] bg-white/5 border border-gold/10 hover:border-gold/30 transition-all group cursor-pointer hover:bg-white/10 text-center md:text-left">
                    <option.icon className="h-10 w-10 md:h-12 md:w-12 text-gold mb-6 mx-auto md:mx-0 group-hover:scale-110 transition-transform" />
                    <h4 className="text-xl md:text-2xl font-bold mb-3">{option.title}</h4>
                    <p className="text-gold/40 text-xs md:text-sm font-light leading-relaxed">{option.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="pt-8">
              {bookingStatus === 'success' ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] bg-green-500/10 border border-green-500/20 text-center"
                >
                  <CheckCircle2 className="h-12 w-12 md:h-16 md:w-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-2xl md:text-4xl font-bold text-green-500 mb-2 tracking-tight">Divine Appointment Requested!</h3>
                  <p className="text-green-500/60 text-base md:text-lg font-light">{pandit.name} will be notified of your request instantly via WhatsApp and SMS.</p>
                </motion.div>
              ) : (
                <div className="p-8 md:p-12 rounded-[2.5rem] md:rounded-[3rem] bg-gold/5 border border-gold/10 divine-glow relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 blur-[100px] rounded-full -mr-32 -mt-32 group-hover:bg-gold/10 transition-colors" />
                  <div className="relative flex flex-col md:flex-row items-center justify-between gap-8 md:gap-10 text-center md:text-left">
                    <div>
                      <h3 className="text-2xl md:text-3xl font-bold mb-3 tracking-tight">Schedule Your Ritual</h3>
                      <p className="text-gold/40 text-base md:text-lg font-light">Secure your preferred date and time for a personalized Vedic consultation.</p>
                    </div>
                    <Button 
                      onClick={handleBook}
                      disabled={bookingStatus === 'booking' || bookingStatus === 'verifying'}
                      className="h-16 md:h-20 w-full md:w-auto px-10 md:px-16 rounded-2xl md:rounded-3xl gold-gradient text-maroon font-black text-lg md:text-xl uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-2xl"
                    >
                      {bookingStatus === 'booking' ? 'Invoking...' : bookingStatus === 'verifying' ? 'Verifying...' : 'Request Slot'}
                    </Button>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      <div className="h-32" />

      {/* Payment Gateway Modal */}
      <AnimatePresence>
        {showPaymentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-white rounded-[2.5rem] overflow-hidden shadow-2xl relative"
            >
              <button onClick={() => setShowPaymentModal(false)} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                <X className="h-5 w-5" />
              </button>
              
              <div className="p-8 text-center border-b border-gray-100">
                <div className="w-16 h-16 rounded-full bg-saffron/10 flex items-center justify-center mx-auto mb-4 text-saffron">
                  <CreditCard className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold text-temple-black tracking-tight mb-1">Secure Payment</h3>
                <p className="text-sm text-gray-500 font-medium">
                  {showPaymentModal === 'unlock' ? `Consultancy Fee: ₹${pandit.profile?.appointmentFee}` : `Booking Base Price: ₹${pandit.profile?.hourlyRate}`}
                </p>
              </div>

              <div className="p-8 space-y-4">
                <button 
                  onClick={() => showPaymentModal === 'unlock' ? executeUnlock('PhonePe') : executeBook('PhonePe')}
                  className="w-full flex items-center justify-center gap-3 p-4 rounded-2xl border-2 border-[#5f259f]/20 hover:border-[#5f259f] bg-white hover:bg-[#5f259f]/5 transition-all text-[#5f259f] font-bold"
                >
                  <img src="https://upload.wikimedia.org/wikipedia/commons/7/71/PhonePe_Logo.svg" alt="PhonePe" className="h-6 object-contain" />
                  Pay with PhonePe
                </button>
                
                <button 
                  onClick={() => showPaymentModal === 'unlock' ? executeUnlock('GooglePay') : executeBook('GooglePay')}
                  className="w-full flex items-center justify-center gap-3 p-4 rounded-2xl border-2 border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50 transition-all text-gray-700 font-bold"
                >
                  <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" alt="GPay" className="h-5 object-contain" />
                  Pay with Google Pay
                </button>
                
                <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-6 flex items-center justify-center gap-1">
                  <ShieldCheck className="h-3 w-3" /> 100% Secure Transaction
                </p>
              </div>
            </motion.div>
          </div>
        )}

        {verifyingPayment && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="w-full max-w-md bg-white rounded-[2rem] md:rounded-[2.5rem] overflow-hidden shadow-2xl relative my-8"
            >
              <div className="p-6 md:p-8 text-center border-b border-gray-100 bg-gray-50/50">
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-4 text-blue-500">
                  <ShieldCheck className="h-6 w-6 md:h-8 md:w-8" />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-temple-black tracking-tight mb-1">Verify Payment</h3>
                <p className="text-xs md:text-sm text-gray-500 font-medium mb-4">
                  Complete payment using QR or Link, then click "I have Paid"
                </p>

                {/* QR Code Section for Desktop/Laptop Users */}
                {verifyingPayment.upiIntent && (
                  <div className="mb-6 p-4 bg-white rounded-2xl border border-gray-200 shadow-sm inline-block">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(verifyingPayment.upiIntent)}`} 
                      alt="Payment QR Code"
                      className="w-32 h-32 md:w-40 md:h-40 mx-auto"
                    />
                    <p className="mt-3 text-[10px] text-gray-400 font-bold uppercase tracking-widest">Scan with any UPI App</p>
                  </div>
                )}

                <div className="space-y-3">
                  {verifyingPayment.upiIntent && (
                    <a 
                      href={verifyingPayment.upiIntent} 
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block md:hidden w-full py-4 bg-green-500 text-white font-bold rounded-xl hover:bg-green-600 transition-colors text-sm uppercase tracking-widest"
                    >
                      Open UPI App
                    </a>
                  )}
                  <p className="text-[9px] text-gray-400 font-medium md:hidden uppercase tracking-tighter">Tap to open PhonePe/GPay on your phone</p>
                </div>
              </div>

              <div className="p-6 md:p-8 space-y-4">
                <Button 
                  onClick={() => confirmPayment()}
                  disabled={bookingStatus === 'verifying'}
                  className="w-full h-14 md:h-16 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base md:text-lg transition-all shadow-lg"
                >
                  {bookingStatus === 'verifying' ? 'Verifying Transaction...' : 'I have Paid'}
                </Button>
                
                <button 
                  onClick={() => setVerifyingPayment(null)}
                  className="w-full p-2 text-xs md:text-sm text-gray-400 font-medium hover:text-gray-600 transition-colors uppercase tracking-widest"
                >
                  Cancel & Go Back
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  )
}
