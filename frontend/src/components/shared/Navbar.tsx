'use client'

import { Bell, User, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export const Navbar = () => {
  const [user, setUser] = useState<{ name: string; role?: string } | null>(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      const userData = JSON.parse(storedUser)
      setUser(userData)
    }
  }, [])

  return (
    <nav className="fixed top-0 w-full z-50 bg-temple-black/40 backdrop-blur-xl border-b border-gold/10">
      <div className="container mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between">
        <Link href="/" className="text-xl md:text-2xl font-bold tracking-tighter flex items-center gap-2">
          <span className="text-ivory">Divine</span>
          <span className="text-saffron">Connect</span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden lg:flex items-center gap-8 xl:gap-10 text-[10px] xl:text-xs uppercase tracking-[0.2em] text-ivory/70 font-black">
          <Link href="/temples" className="hover:text-gold transition-colors">Temples</Link>
          <Link href="/pandits" className="hover:text-gold transition-colors">Pandits</Link>
          <Link href="/pujas" className="hover:text-gold transition-colors">Pujas</Link>
          <Link href="/live" className="hover:text-gold transition-colors">Live Darshan</Link>
          {user && <Link href="/dashboard" className="hover:text-gold transition-colors">Dashboard</Link>}
          {user?.role === 'SUPER_ADMIN' && <Link href="/admin" className="hover:text-saffron transition-colors text-saffron font-bold underline decoration-2 underline-offset-4">Admin</Link>}
        </div>

        <div className="flex items-center gap-3 md:gap-6">
          <button className="text-gold/80 hover:text-gold transition-colors relative hidden sm:block">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-saffron rounded-full animate-pulse" />
          </button>
          
          {user ? (
            <Link href="/dashboard" className="flex items-center gap-2 px-3 md:px-4 py-2 rounded-full bg-gold/10 border border-gold/20 text-gold text-xs font-bold transition-all hover:bg-gold/20">
              <User className="h-3.5 w-3.5 md:h-4 md:w-4" />
              <span className="hidden xs:inline">{user.name.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link href="/login" className="px-4 md:px-6 py-2 rounded-full border border-gold/30 text-gold text-[10px] md:text-xs font-bold hover:bg-gold/10 transition-all uppercase tracking-widest">
              Join Now
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden text-gold p-1"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-temple-black/95 backdrop-blur-3xl border-b border-gold/10 px-6 py-8 space-y-6 animate-in slide-in-from-top duration-300">
          <div className="flex flex-col gap-6 text-[10px] uppercase tracking-[0.2em] text-ivory/70 font-black">
            <Link href="/temples" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-gold transition-colors border-b border-white/5 pb-2">Temples</Link>
            <Link href="/pandits" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-gold transition-colors border-b border-white/5 pb-2">Pandits</Link>
            <Link href="/pujas" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-gold transition-colors border-b border-white/5 pb-2">Pujas</Link>
            <Link href="/live" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-gold transition-colors border-b border-white/5 pb-2">Live Darshan</Link>
            {user && <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-gold transition-colors border-b border-white/5 pb-2">Dashboard</Link>}
            {user?.role === 'SUPER_ADMIN' && <Link href="/admin" onClick={() => setIsMobileMenuOpen(false)} className="text-saffron font-bold">Admin Portal</Link>}
          </div>
          <div className="pt-4 flex items-center justify-between">
            <div className="flex gap-4">
               <button className="text-gold/80 p-2 rounded-lg bg-gold/10">
                <Bell className="h-5 w-5" />
               </button>
               {user && (
                 <button className="text-gold/80 p-2 rounded-lg bg-gold/10">
                   <User className="h-5 w-5" />
                 </button>
               )}
            </div>
            {!user && (
              <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="px-6 py-2 rounded-full gold-gradient text-maroon text-[10px] font-black uppercase tracking-widest">
                Login / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
