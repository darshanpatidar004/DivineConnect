'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/shared/Navbar'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, Clock, CheckCircle2, User, Settings, LogOut, ShieldCheck, Mail, Key, Image as ImageIcon, MapPin, Phone, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Image from 'next/image'

interface Profile {
  avatarUrl?: string;
  expertise?: string;
  languages?: string;
  bio?: string;
  hourlyRate?: number;
  appointmentFee?: number;
  experience?: number;
  qualification?: string;
  achievements?: string;
  lineage?: string;
  phoneNumber?: string;
}

interface UserData {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  address?: string;
  profile?: Profile;
}

interface Booking {
  id: string;
  userId: string;
  panditId: string;
  pujaId: string;
  date: string;
  status: string;
  pandit?: UserData;
  puja?: any;
  temple?: any;
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'bookings' | 'settings'>('bookings')
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<UserData | null>(null)
  
  // Profile Form State
  const [formData, setFormData] = useState<any>({})
  
  const router = useRouter()

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    const token = localStorage.getItem('token')

    if (!storedUser || !token) {
      router.push('/login')
      return
    }

    const userData = JSON.parse(storedUser)

    // Fetch Full Profile
    fetch('http://localhost:8000/api/v1/users/profile', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(fullUser => {
        setUser(fullUser)
        setFormData({
          name: fullUser.name,
          phone: fullUser.phone || '',
          address: fullUser.address || '',
          avatarUrl: fullUser.profile?.avatarUrl || '',
          expertise: fullUser.profile?.expertise || '',
          languages: fullUser.profile?.languages || '',
          bio: fullUser.profile?.bio || '',
          hourlyRate: fullUser.profile?.hourlyRate || '',
          appointmentFee: fullUser.profile?.appointmentFee || '',
          experience: fullUser.profile?.experience || '',
          qualification: fullUser.profile?.qualification || '',
          achievements: fullUser.profile?.achievements || '',
          lineage: fullUser.profile?.lineage || '',
          phoneNumber: fullUser.profile?.phoneNumber || '',
        })
      })
      .catch(() => setUser(userData))

    // Fetch Bookings
    fetch(`http://localhost:8000/api/v1/bookings/${userData.id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setBookings(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/login')
  }

  const handlePrintInvoice = (booking: any) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
      <html>
        <head>
          <title>Invoice - ${booking.id}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #333; line-height: 1.5; }
            .logo { font-size: 24px; font-weight: bold; color: #800000; }
            .invoice-title { font-size: 32px; font-weight: bold; text-align: right; }
            .details { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
            .section-title { font-size: 10px; text-transform: uppercase; color: #999; letter-spacing: 1px; font-weight: 900; margin-bottom: 8px; }
            .info { font-weight: bold; font-size: 16px; }
            table { width: 100%; border-collapse: collapse; margin-top: 40px; }
            th { text-align: left; border-bottom: 2px solid #f4c430; padding: 12px; font-size: 12px; text-transform: uppercase; color: #666; }
            td { padding: 20px 12px; border-bottom: 1px solid #eee; }
            .total-row { background: #fafafa; }
            .total-label { text-align: right; font-weight: bold; padding-right: 20px; }
            .total-amount { font-size: 24px; font-weight: bold; color: #f4c430; text-align: right; }
            .footer { margin-top: 60px; text-align: center; color: #999; font-size: 12px; border-top: 1px solid #eee; pt: 20px; }
          </style>
        </head>
        <body>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; border-bottom: 4px solid #f4c430; padding-bottom: 20px;">
            <div>
              <div class="logo">DIVINE CONNECT</div>
              <div style="font-size: 12px; color: #666; margin-top: 4px;">Sacred Rituals & Pandit Bookings</div>
            </div>
            <div class="invoice-title">INVOICE</div>
          </div>

          <div class="details">
            <div>
              <div class="section-title">Billed To</div>
              <div class="info">${user?.name || 'Devotee'}</div>
              <div style="font-size: 14px; color: #666;">${user?.email || ''}</div>
              <div style="font-size: 14px; color: #666;">${user?.phone || ''}</div>
            </div>
            <div style="text-align: right;">
              <div class="section-title">Invoice Details</div>
              <div class="info">#${booking.id.slice(0, 8).toUpperCase()}</div>
              <div style="font-size: 14px; color: #666;">Date: ${new Date(booking.date).toLocaleDateString()}</div>
              <div style="font-size: 14px; color: #666;">Status: ${booking.status}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Sacred Location</th>
                <th>Scholar</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div style="font-weight: bold;">${booking.puja?.title || 'Pandit Consultation'}</div>
                  <div style="font-size: 12px; color: #666; margin-top: 4px;">Ritual Service</div>
                </td>
                <td>${booking.temple?.name || 'Direct Consultation'}</td>
                <td>${booking.pandit?.name || 'Assigned Scholar'}</td>
                <td style="text-align: right; font-weight: bold;">₹${booking.puja?.basePrice || booking.pandit?.profile?.appointmentFee || 0}</td>
              </tr>
              <tr class="total-row">
                <td colspan="3" class="total-label">Grand Total</td>
                <td class="total-amount">₹${booking.puja?.basePrice || booking.pandit?.profile?.appointmentFee || 0}</td>
              </tr>
            </tbody>
          </table>

          <div style="margin-top: 40px; padding: 20px; background: #fff9e6; border-radius: 12px; font-size: 13px; color: #856404; border: 1px solid #ffeeba;">
            <strong>Payment Reference:</strong> ${booking.paymentId || 'Prepaid Transaction'}
          </div>

          <div class="footer">
            <p>Thank you for choosing DivineConnect for your spiritual journey.</p>
            <p style="margin-top: 20px;">This is a computer-generated document and does not require a physical signature.</p>
          </div>

          <script>
            window.onload = () => {
              window.print();
              setTimeout(() => { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:8000/api/v1/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          address: formData.address,
          avatarUrl: formData.avatarUrl,
          profileData: user?.role === 'PANDIT' ? {
            expertise: formData.expertise,
            languages: formData.languages,
            bio: formData.bio,
            hourlyRate: Number(formData.hourlyRate),
            appointmentFee: Number(formData.appointmentFee),
            experience: Number(formData.experience),
            qualification: formData.qualification,
            achievements: formData.achievements,
            lineage: formData.lineage,
            phoneNumber: formData.phoneNumber
          } : undefined
        })
      });
      if (res.ok) alert('Profile updated successfully!');
      else alert('Failed to update profile.');
    } catch (err) {
      console.error(err);
      alert('Error updating profile');
    }
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const token = localStorage.getItem('token');
    const formDataObj = new FormData();
    formDataObj.append('photo', file);

    try {
      const res = await fetch('http://localhost:8000/api/v1/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formDataObj
      });
      const data = await res.json();
      if (data.url) {
        setFormData({ ...formData, avatarUrl: data.url });
        alert('Photo uploaded successfully! Don\'t forget to save changes.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to upload photo');
    }
  }

  if (!user) return null

  return (
    <main className="min-h-screen bg-ivory">
      <Navbar />
      
      <div className="pt-24 md:pt-32 container mx-auto px-4 md:px-6 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 md:gap-12">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <div className="p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-temple-black text-ivory divine-glow relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 blur-2xl rounded-full -mr-12 -mt-12" />
              
              <div className="flex flex-row lg:flex-col items-center gap-4 mb-6 md:mb-10 relative">
                <div className="w-16 h-16 md:w-24 md:h-24 rounded-2xl md:rounded-3xl bg-gold/10 border border-gold/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {user.profile?.avatarUrl ? (
                    <Image src={user.profile.avatarUrl} alt={user.name} width={96} height={96} className="object-cover w-full h-full" />
                  ) : (
                    <User className="text-gold h-8 w-8 md:h-10 md:w-10" />
                  )}
                </div>
                <div className="text-left lg:text-center">
                  <p className="text-[8px] md:text-[10px] text-gold/60 uppercase font-black tracking-widest">{user.role}</p>
                  <p className="text-lg md:text-xl font-bold tracking-tight mt-1">{user.name}</p>
                </div>
              </div>
              
              <nav className="flex flex-row lg:flex-col gap-2 md:gap-3 relative overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 no-scrollbar">
                <button 
                  onClick={() => setActiveTab('bookings')}
                  className={`flex-shrink-0 lg:w-full flex items-center gap-3 md:gap-4 px-4 md:px-6 py-3 md:py-4 rounded-xl md:rounded-2xl transition-all font-bold text-xs md:text-sm text-left ${activeTab === 'bookings' ? 'bg-gold text-maroon shadow-lg scale-[1.02]' : 'hover:bg-white/5 text-gold/60'}`}
                >
                  <Calendar className="h-4 w-4" /> Bookings
                </button>
                <button 
                  onClick={() => setActiveTab('settings')}
                  className={`flex-shrink-0 lg:w-full flex items-center gap-3 md:gap-4 px-4 md:px-6 py-3 md:py-4 rounded-xl md:rounded-2xl transition-all font-bold text-xs md:text-sm text-left ${activeTab === 'settings' ? 'bg-gold text-maroon shadow-lg scale-[1.02]' : 'hover:bg-white/5 text-gold/60'}`}
                >
                  <Settings className="h-4 w-4" /> Settings
                </button>
                
                {user.role === 'SUPER_ADMIN' && (
                  <button 
                    onClick={() => router.push('/admin')}
                    className="flex-shrink-0 lg:w-full flex items-center gap-3 md:gap-4 px-4 md:px-6 py-3 md:py-4 rounded-xl md:rounded-2xl hover:bg-saffron/10 text-saffron transition-all font-bold text-xs md:text-sm text-left border border-saffron/20"
                  >
                    <ShieldCheck className="h-4 w-4" /> Admin
                  </button>
                )}

                <button 
                  onClick={handleLogout}
                  className="flex-shrink-0 lg:w-full flex items-center gap-3 md:gap-4 px-4 md:px-6 py-3 md:py-4 rounded-xl md:rounded-2xl hover:bg-red-500/10 text-red-500 transition-all font-bold text-xs md:text-sm text-left"
                >
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {activeTab === 'bookings' ? (
                <motion.div
                  key="bookings"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h1 className="text-3xl md:text-4xl font-bold text-temple-black tracking-tight">Sacred Appointments</h1>
                    <div className="w-fit px-4 py-2 rounded-full bg-temple-black/5 border border-temple-black/10 text-[10px] font-bold uppercase tracking-widest text-temple-black/60">
                      {bookings.length} Total Bookings
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    {loading ? (
                      <div className="grid gap-6">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className="h-32 rounded-[2rem] bg-temple-black/5 animate-pulse" />
                        ))}
                      </div>
                    ) : bookings.length === 0 ? (
                      <div className="p-20 rounded-[3rem] border-2 border-dashed border-gold/20 text-center bg-white/50 backdrop-blur-sm">
                        <Calendar className="h-16 w-16 text-gold/20 mx-auto mb-6" />
                        <h3 className="text-2xl font-bold text-temple-black/40 mb-2">No Sacred Rituals</h3>
                        <p className="text-gold/40 font-light max-w-xs mx-auto">Your spiritual journey starts with your first ritual.</p>
                        <Button onClick={() => router.push('/temples')} className="mt-8 rounded-full gold-gradient text-maroon font-bold px-8">Explore Temples</Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-6">
                        {bookings.map((booking, i) => (
                          <motion.div
                            key={booking.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="p-8 rounded-[2.5rem] bg-white border border-gold/10 shadow-sm flex flex-col md:flex-row gap-6 items-start md:items-center justify-between group hover:border-gold/30 hover:shadow-xl transition-all"
                          >
                            <div className="flex items-center gap-8">
                              <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-gold/10 text-gold group-hover:scale-110 transition-transform flex-shrink-0">
                                <Calendar className="h-8 w-8" />
                              </div>
                              <div className="space-y-2">
                                <h4 className="text-xl font-bold text-temple-black tracking-tight">{booking.puja?.title || 'Pandit Consultation'}</h4>
                                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 font-medium">
                                  <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-saffron" /> {new Date(booking.date).toLocaleDateString()}</span>
                                  {booking.temple && <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-saffron" /> {booking.temple.name}</span>}
                                  {booking.pandit && <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-saffron" /> {booking.pandit.name}</span>}
                                </div>
                                {booking.status === 'CONFIRMED' && booking.pandit?.profile?.phoneNumber && (
                                  <div className="flex items-center gap-2 text-sm text-green-600 font-bold bg-green-50 w-fit px-3 py-1 rounded-lg mt-2 border border-green-100">
                                    <Phone className="h-4 w-4" /> {booking.pandit.profile.phoneNumber}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-3 w-full md:w-auto">
                              <div className={`px-4 py-2 rounded-full font-bold text-[10px] uppercase tracking-widest border flex items-center gap-2 ${booking.status === 'CONFIRMED' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 'bg-orange-500/10 text-orange-600 border-orange-500/20'}`}>
                                <CheckCircle2 className="h-3.5 w-3.5" /> {booking.status}
                              </div>
                              <p className="text-[10px] text-gray-300 font-medium whitespace-nowrap">Ref ID: #{booking.id.slice(0, 8)}</p>
                              {booking.status === 'CONFIRMED' && (
                                <button 
                                  onClick={() => handlePrintInvoice(booking)}
                                  className="text-[10px] font-bold text-gold hover:text-saffron transition-colors uppercase tracking-widest flex items-center gap-1.5 mt-1"
                                >
                                  <ShieldCheck className="h-3 w-3" /> Print Invoice
                                </button>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <h1 className="text-4xl font-bold text-temple-black tracking-tight">Personal Sanctum</h1>
                  
                  <form onSubmit={handleUpdateProfile} className="space-y-8">
                    {/* General Settings */}
                    <div className="p-10 rounded-[3rem] bg-white border border-gold/10 shadow-sm space-y-8">
                      <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
                        <div className="p-3 rounded-2xl bg-gold/10 text-gold">
                          <Settings className="h-6 w-6" />
                        </div>
                        <h3 className="text-2xl font-bold text-temple-black">General Profile</h3>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Full Name</label>
                          <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                            <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full h-12 pl-12 pr-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-gold/50 transition-all text-sm font-medium" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Profile Photo</label>
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gold/10 border border-gold/20 flex items-center justify-center overflow-hidden">
                              {formData.avatarUrl ? (
                                <Image src={formData.avatarUrl} alt="Avatar" width={48} height={48} className="object-cover w-full h-full" />
                              ) : (
                                <ImageIcon className="text-gold h-6 w-6" />
                              )}
                            </div>
                            <label className="flex-1">
                              <div className="w-full h-12 rounded-xl border border-dashed border-gold/30 bg-gold/5 hover:bg-gold/10 transition-all flex items-center justify-center gap-2 cursor-pointer group">
                                <ImageIcon className="h-4 w-4 text-gold group-hover:scale-110 transition-transform" />
                                <span className="text-xs font-bold text-gold uppercase tracking-widest">Upload or Click Photo</span>
                              </div>
                              <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                            </label>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Phone Number</label>
                          <div className="relative">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                            <input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+91 9876543210" className="w-full h-12 pl-12 pr-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-gold/50 transition-all text-sm font-medium" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Address</label>
                          <div className="relative">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                            <input value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Your spiritual abode..." className="w-full h-12 pl-12 pr-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-gold/50 transition-all text-sm font-medium" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Pandit Specific Settings */}
                    {user.role === 'PANDIT' && (
                      <div className="p-10 rounded-[3rem] bg-white border border-gold/10 shadow-sm space-y-8">
                        <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
                          <div className="p-3 rounded-2xl bg-saffron/10 text-saffron">
                            <Star className="h-6 w-6" />
                          </div>
                          <h3 className="text-2xl font-bold text-temple-black">Pandit Details</h3>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Bio</label>
                            <textarea value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="w-full h-24 p-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-gold/50 transition-all text-sm font-medium resize-none" placeholder="Short bio..." />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Expertise (Comma separated)</label>
                            <textarea value={formData.expertise} onChange={e => setFormData({...formData, expertise: e.target.value})} className="w-full h-24 p-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-gold/50 transition-all text-sm font-medium resize-none" placeholder="Vedic Astrology, Havan" />
                          </div>
                          
                          <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Languages</label>
                            <input value={formData.languages} onChange={e => setFormData({...formData, languages: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-gold/50 transition-all text-sm font-medium" placeholder="Hindi, English" />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Phone Number (For Confirmed Users)</label>
                            <input value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-gold/50 transition-all text-sm font-medium" placeholder="+91 9876543210" />
                          </div>

                          <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Hourly Rate (₹)</label>
                            <input type="number" value={formData.hourlyRate} onChange={e => setFormData({...formData, hourlyRate: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-gold/50 transition-all text-sm font-medium" />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Appointment Fee (₹)</label>
                            <input type="number" value={formData.appointmentFee} onChange={e => setFormData({...formData, appointmentFee: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-gold/50 transition-all text-sm font-medium" />
                          </div>

                          <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Experience (Years)</label>
                            <input type="number" value={formData.experience} onChange={e => setFormData({...formData, experience: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-gold/50 transition-all text-sm font-medium" />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Qualification</label>
                            <input value={formData.qualification} onChange={e => setFormData({...formData, qualification: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-gold/50 transition-all text-sm font-medium" placeholder="MA in Sanskrit" />
                          </div>
                          
                          <div className="space-y-2 md:col-span-2">
                            <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Achievements</label>
                            <input value={formData.achievements} onChange={e => setFormData({...formData, achievements: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-gold/50 transition-all text-sm font-medium" />
                          </div>
                          <div className="space-y-2 md:col-span-2">
                            <label className="text-[10px] uppercase tracking-widest font-black text-gray-400 ml-1">Spiritual Lineage</label>
                            <input value={formData.lineage} onChange={e => setFormData({...formData, lineage: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-gold/50 transition-all text-sm font-medium" />
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <Button type="submit" className="w-full h-14 rounded-2xl gold-gradient text-maroon font-bold text-lg uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all">
                      Save All Changes
                    </Button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </main>
  )
}
