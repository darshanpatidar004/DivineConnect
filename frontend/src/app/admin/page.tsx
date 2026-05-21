'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/shared/Navbar'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, Calendar, MapPin, Star, Activity, ArrowUpRight, Search, 
  ShieldCheck, Trash2, Plus, Edit, CheckCircle2, XCircle, LayoutDashboard
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface AdminStats {
  users: number;
  bookings: number;
  temples: number;
  pandits: number;
  recentBookings: any[];
}

type TabType = 'overview' | 'users' | 'approvals' | 'temples' | 'pujas' | 'pandits' | 'bookings';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [data, setData] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedBooking, setSelectedBooking] = useState<any>(null)
  const router = useRouter()

  const fetchStats = async (token: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/admin/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          router.push('/login')
        }
        return
      }
      const d = await res.json()
      setStats(d)
    } catch (err) {
      console.error("Failed to fetch stats:", err)
    } finally {
      setLoading(false)
    }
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
              <div class="info">${booking.user?.name || 'Devotee'}</div>
              <div style="font-size: 14px; color: #666;">${booking.user?.email || ''}</div>
              <div style="font-size: 14px; color: #666;">${booking.user?.phone || ''}</div>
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

  const fetchData = async (tab: TabType) => {
    const token = localStorage.getItem('token')
    if (!token) return

    setLoading(true)
    let endpoint = ''
    switch(tab) {
      case 'users': endpoint = 'users'; break;
      case 'approvals': endpoint = 'pandits/pending'; break;
      case 'pandits': endpoint = 'pandits'; break;
      case 'temples': endpoint = 'temples'; break;
      case 'pujas': endpoint = 'pujas'; break;
      case 'bookings': endpoint = 'bookings'; break;
      default: return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/admin/${endpoint}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Sacred data retrieval failed')
      const d = await res.json()
      setData(Array.isArray(d) ? d : [])
    } catch (err) {
      console.error(err)
      setData([])
    } finally {
      setLoading(false)
    }
  }

  const fetchBookingDetail = async (id: string) => {
    const token = localStorage.getItem('token')
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/admin/bookings/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    const d = await res.json()
    setSelectedBooking(d)
  }

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    const token = localStorage.getItem('token')

    if (!storedUser || !token) {
      router.push('/login')
      return
    }

    const user = JSON.parse(storedUser)
    if (user.role !== 'SUPER_ADMIN') {
      router.push('/dashboard')
      return
    }

    fetchStats(token)
  }, [router])

  useEffect(() => {
    if (activeTab !== 'overview') {
      fetchData(activeTab)
    }
  }, [activeTab])

  const handleApprove = async (id: string) => {
    const token = localStorage.getItem('token')
    await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/admin/pandits/${id}/approve`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    })
    fetchData('approvals')
  }

  const handleDelete = async (type: string, id: string) => {
    if (!confirm('Are you sure you want to delete this sacred record?')) return
    const token = localStorage.getItem('token')
    await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/admin/${type}/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    })
    fetchData(activeTab)
  }

  if (!stats && loading) return <div className="min-h-screen bg-temple-black flex items-center justify-center text-gold font-bold uppercase tracking-widest">Accessing Sacred Vault...</div>

  return (
    <main className="min-h-screen bg-ivory">
      <Navbar />
      
      <div className="pt-32 container mx-auto px-6 pb-20">
        <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
          <div>
            <h1 className="text-5xl font-bold text-temple-black tracking-tighter uppercase">Divine <span className="text-saffron">Console</span></h1>
            <p className="text-gray-400 font-light mt-2 italic">Governing the spiritual infrastructure.</p>
          </div>
          <div className="flex gap-3 bg-white p-2 rounded-2xl shadow-sm border border-gold/10 flex-wrap">
            {[
              { id: 'overview', icon: LayoutDashboard, label: 'Stats' },
              { id: 'approvals', icon: ShieldCheck, label: 'Verify' },
              { id: 'users', icon: Users, label: 'Users' },
              { id: 'pandits', icon: Star, label: 'Pandits' },
              { id: 'temples', icon: MapPin, label: 'Temples' },
              { id: 'pujas', icon: Star, label: 'Pujas' },
              { id: 'bookings', icon: Calendar, label: 'Bookings' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-temple-black text-gold shadow-lg' : 'text-gray-400 hover:bg-gray-50'}`}
              >
                <tab.icon className="h-4 w-4" /> {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab !== 'overview' && (
          <div className="mb-6 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input 
              type="text" 
              placeholder={`Search ${activeTab}...`} 
              className="w-full h-14 pl-12 pr-4 rounded-2xl border border-gray-200 focus:border-gold/50 outline-none text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        )}

        <AnimatePresence mode="wait">
          {activeTab === 'overview' && stats && (
            <motion.div 
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-16"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {[
                  { label: 'Total Devotees', value: stats.users, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                  { label: 'Active Bookings', value: stats.bookings, icon: Calendar, color: 'text-saffron', bg: 'bg-saffron/10' },
                  { label: 'Sacred Temples', value: stats.temples, icon: MapPin, color: 'text-green-500', bg: 'bg-green-500/10' },
                  { label: 'Verified Pandits', value: stats.pandits, icon: Star, color: 'text-gold', bg: 'bg-gold/10' },
                ].map((stat, i) => (
                  <div key={i} className="p-8 rounded-[2.5rem] bg-white border border-gold/10 shadow-sm">
                    <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center mb-6`}>
                      <stat.icon className="h-6 w-6" />
                    </div>
                    <p className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1">{stat.label}</p>
                    <h3 className="text-4xl font-bold text-temple-black">{stat.value}</h3>
                  </div>
                ))}
              </div>

              <div className="space-y-8">
                <h2 className="text-2xl font-bold text-temple-black tracking-tight flex items-center gap-3">
                  <Activity className="h-6 w-6 text-saffron" /> Recent Divine Activity
                </h2>
                <div className="bg-white rounded-[3rem] border border-gold/10 shadow-sm overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-temple-black/5 text-[10px] uppercase font-black tracking-widest text-gray-400">
                        <th className="px-8 py-6">User</th>
                        <th className="px-8 py-6">Status</th>
                        <th className="px-8 py-6">Reference</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                      {stats.recentBookings && stats.recentBookings.length > 0 ? (
                        stats.recentBookings.map((booking: any) => (
                          <tr key={booking.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-8 py-6 font-bold text-temple-black">{booking.user?.name}</td>
                            <td className="px-8 py-6">
                              <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-600 text-[10px] font-bold uppercase tracking-widest">
                                {booking.status}
                              </span>
                            </td>
                            <td className="px-8 py-6 text-gray-400 font-mono">#{booking.id?.slice(0,8)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={3} className="px-8 py-12 text-center text-gray-400 italic">
                            No recent divine activity recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab !== 'overview' && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold text-temple-black capitalize tracking-tight">{activeTab} Management</h2>
                {(activeTab === 'temples' || activeTab === 'pujas') && (
                  <Button className="gold-gradient text-maroon font-bold rounded-2xl flex items-center gap-2">
                    <Plus className="h-4 w-4" /> Add New {activeTab === 'temples' ? 'Temple' : 'Puja'}
                  </Button>
                )}
              </div>

              <div className="bg-white rounded-[3rem] border border-gold/10 shadow-sm overflow-hidden min-h-[400px]">
                {loading ? (
                  <div className="h-[400px] flex items-center justify-center text-gold/40 animate-pulse font-bold uppercase tracking-widest">Retrieving Sacred Data...</div>
                ) : data.length === 0 ? (
                  <div className="h-[400px] flex flex-col items-center justify-center text-gray-300">
                    <XCircle className="h-16 w-16 mb-4 opacity-10" />
                    <p className="font-medium">No records found in this sanctuary.</p>
                  </div>
                ) : (
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-temple-black/5 text-[10px] uppercase font-black tracking-widest text-gray-400">
                        {activeTab === 'users' && <>
                          <th className="px-8 py-6">Name</th>
                          <th className="px-8 py-6">Role</th>
                          <th className="px-8 py-6">Status</th>
                        </>}
                        {activeTab === 'approvals' && <>
                          <th className="px-8 py-6">Pandit</th>
                          <th className="px-8 py-6">Expertise</th>
                          <th className="px-8 py-6">Action</th>
                        </>}
                        {activeTab === 'pandits' && <>
                          <th className="px-8 py-6">Pandit Name</th>
                          <th className="px-8 py-6">Expertise</th>
                          <th className="px-8 py-6">Fee</th>
                        </>}
                        {activeTab === 'temples' && <>
                          <th className="px-8 py-6">Temple Name</th>
                          <th className="px-8 py-6">Location</th>
                          <th className="px-8 py-6">Pujas</th>
                        </>}
                        {activeTab === 'pujas' && <>
                          <th className="px-8 py-6">Ritual Title</th>
                          <th className="px-8 py-6">Temple</th>
                          <th className="px-8 py-6">Price</th>
                        </>}
                        {activeTab === 'bookings' && <>
                          <th className="px-8 py-6">Booking Date</th>
                          <th className="px-8 py-6">User</th>
                          <th className="px-8 py-6">Status</th>
                          <th className="px-8 py-6">Payment ID</th>
                        </>}
                        <th className="px-8 py-6 text-right">Operations</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                      {data?.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                          {activeTab === 'users' && <>
                            <td className="px-8 py-6 font-bold text-temple-black">{item.name}</td>
                            <td className="px-8 py-6 text-gray-400 font-medium uppercase tracking-widest text-[10px]">{item.role}</td>
                            <td className="px-8 py-6">
                              <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-600 text-[10px] font-bold uppercase tracking-widest">Active</span>
                            </td>
                          </>}
                          {activeTab === 'approvals' && <>
                            <td className="px-8 py-6 font-bold text-temple-black">{item.name}</td>
                            <td className="px-8 py-6 text-gray-400 font-medium italic">{item.profile?.expertise}</td>
                            <td className="px-8 py-6">
                              <button 
                                onClick={() => handleApprove(item.id)}
                                className="px-4 py-2 rounded-xl bg-saffron text-white text-[10px] font-bold uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2"
                              >
                                <CheckCircle2 className="h-3 w-3" /> Approve
                              </button>
                            </td>
                          </>}
                          {activeTab === 'pandits' && <>
                            <td className="px-8 py-6 font-bold text-temple-black">{item.name}</td>
                            <td className="px-8 py-6 text-gray-400 font-medium italic">{item.profile?.expertise}</td>
                            <td className="px-8 py-6 font-bold text-gold">₹{item.profile?.appointmentFee}</td>
                          </>}
                          {activeTab === 'temples' && <>
                            <td className="px-8 py-6 font-bold text-temple-black">{item.name}</td>
                            <td className="px-8 py-6 text-gray-400 font-medium">{item.location}</td>
                            <td className="px-8 py-6 font-bold text-saffron">{item.pujas?.length || 0}</td>
                          </>}
                          {activeTab === 'pujas' && <>
                            <td className="px-8 py-6 font-bold text-temple-black">{item.title}</td>
                            <td className="px-8 py-6 text-gray-400 font-medium">{item.temple?.name}</td>
                            <td className="px-8 py-6 font-bold text-gold">₹{item.basePrice}</td>
                          </>}
                          {activeTab === 'bookings' && <>
                            <td className="px-8 py-6 font-bold text-temple-black">{new Date(item.date).toLocaleDateString()}</td>
                            <td className="px-8 py-6 text-gray-400 font-medium">{item.user?.name}</td>
                            <td className="px-8 py-6">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${item.status === 'CONFIRMED' ? 'bg-green-500/10 text-green-600' : 'bg-orange-500/10 text-orange-600'}`}>
                                {item.status}
                              </span>
                            </td>
                            <td className="px-8 py-6 text-gray-400 font-mono text-[10px]">{item.paymentId || 'N/A'}</td>
                          </>}
                          <td className="px-8 py-6 text-right">
                            <div className="flex items-center justify-end gap-3">
                              {activeTab === 'bookings' && (
                                <button 
                                  onClick={() => fetchBookingDetail(item.id)}
                                  className="px-3 py-1.5 rounded-lg bg-gold/10 text-gold text-[10px] font-bold uppercase tracking-widest hover:bg-gold hover:text-white transition-all"
                                >
                                  Details
                                </button>
                              )}
                              <button className="p-2 rounded-lg hover:bg-gold/10 text-gold/40 hover:text-gold transition-all"><Edit className="h-4 w-4" /></button>
                              <button 
                                onClick={() => handleDelete(activeTab === 'approvals' ? 'users' : activeTab, item.id)}
                                className="p-2 rounded-lg hover:bg-red-500/10 text-red-500/40 hover:text-red-500 transition-all"
                              ><Trash2 className="h-4 w-4" /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Booking Detail Modal */}
      <AnimatePresence>
        {selectedBooking && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-temple-black/60 backdrop-blur-sm"
            onClick={() => setSelectedBooking(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-ivory w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden border border-gold/20"
              onClick={e => e.stopPropagation()}
            >
              <div className="relative h-48 bg-temple-black overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
                <div className="relative text-center">
                  <h2 className="text-3xl font-bold text-gold uppercase tracking-tighter">Booking <span className="text-white">Details</span></h2>
                  <p className="text-gold/60 font-mono text-xs mt-2 uppercase tracking-[0.2em]">ID: {selectedBooking.id}</p>
                </div>
                <button 
                  onClick={() => setSelectedBooking(null)}
                  className="absolute top-8 right-8 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>

              <div className="p-12 grid grid-cols-1 md:grid-cols-2 gap-12 max-h-[60vh] overflow-y-auto">
                {/* Customer Section */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-gold/10 pb-4">
                    <Users className="h-5 w-5 text-saffron" />
                    <h3 className="text-xl font-bold text-temple-black">Devotee Information</h3>
                  </div>
                  <div className="space-y-4 bg-white p-6 rounded-2xl border border-gold/5">
                    <div>
                      <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Name</p>
                      <p className="font-bold text-temple-black">{selectedBooking.user?.name}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Contact Email</p>
                      <p className="text-gray-600 font-medium">{selectedBooking.user?.email}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Phone</p>
                      <p className="text-gray-600 font-medium">{selectedBooking.user?.phone || 'Not provided'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Address</p>
                      <p className="text-gray-600 font-medium text-xs leading-relaxed">{selectedBooking.user?.address || 'Not provided'}</p>
                    </div>
                  </div>
                </div>

                {/* Pandit Section */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-gold/10 pb-4">
                    <Star className="h-5 w-5 text-gold" />
                    <h3 className="text-xl font-bold text-temple-black">Pandit Information</h3>
                  </div>
                  <div className="space-y-4 bg-white p-6 rounded-2xl border border-gold/5">
                    <div>
                      <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Pandit Name</p>
                      <p className="font-bold text-temple-black">{selectedBooking.pandit?.name || 'Assigned automatically'}</p>
                    </div>
                    {selectedBooking.pandit?.profile && (
                      <>
                        <div>
                          <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Expertise</p>
                          <p className="text-gray-600 font-medium italic text-xs">{selectedBooking.pandit.profile.expertise}</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Phone (Direct)</p>
                          <p className="text-green-600 font-bold">{selectedBooking.pandit.profile.phoneNumber || 'N/A'}</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Puja & Temple Section */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-gold/10 pb-4">
                    <MapPin className="h-5 w-5 text-maroon" />
                    <h3 className="text-xl font-bold text-temple-black">Ritual Details</h3>
                  </div>
                  <div className="space-y-4 bg-white p-6 rounded-2xl border border-gold/5">
                    <div>
                      <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Sacred Puja</p>
                      <p className="font-bold text-saffron">{selectedBooking.puja?.title || 'Pandit Consultation'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Temple Location</p>
                      <p className="text-gray-600 font-medium">{selectedBooking.temple?.name} - {selectedBooking.temple?.location}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Scheduled Date</p>
                      <div className="flex items-center gap-2 text-temple-black font-bold">
                        <Calendar className="h-4 w-4 text-saffron" />
                        {new Date(selectedBooking.date).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Section */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-gold/10 pb-4">
                    <ShieldCheck className="h-5 w-5 text-green-600" />
                    <h3 className="text-xl font-bold text-temple-black">Payment & Status</h3>
                  </div>
                  <div className="space-y-4 bg-white p-6 rounded-2xl border border-gold/5">
                    <div className="flex justify-between items-center">
                      <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest">Current Status</p>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${selectedBooking.status === 'CONFIRMED' ? 'bg-green-500/10 text-green-600' : 'bg-orange-500/10 text-orange-600'}`}>
                        {selectedBooking.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Payment Reference</p>
                      <p className="font-mono text-xs text-gray-400 bg-gray-50 p-3 rounded-lg border border-gray-100">{selectedBooking.paymentId || 'Pending Transaction'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Base Offering</p>
                      <p className="text-2xl font-bold text-gold">₹{selectedBooking.puja?.basePrice || selectedBooking.pandit?.profile?.appointmentFee || 0}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-8 bg-gray-50 flex justify-end gap-4 border-t border-gray-100">
                <Button 
                  onClick={() => setSelectedBooking(null)}
                  className="rounded-2xl px-8 bg-white border border-gray-200 text-gray-500 font-bold hover:bg-gray-100"
                >
                  Close
                </Button>
                <Button 
                  onClick={() => handlePrintInvoice(selectedBooking)}
                  className="rounded-2xl px-8 gold-gradient text-maroon font-bold shadow-lg"
                >
                  Print Invoice
                </Button>              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
