'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/shared/Navbar'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('USER')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('http://localhost:8000/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, role }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || 'Registration failed')
      }

      // Automatically login or redirect to login
      router.push('/login')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-temple-black text-ivory flex items-center justify-center">
      <Navbar />
      <div className="w-full max-w-md p-8 rounded-3xl border border-gold/20 bg-white/5 backdrop-blur-xl">
        <h1 className="text-3xl font-bold mb-6 text-center">Create <span className="text-saffron">Divine</span> Account</h1>
        
        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/50 text-red-500 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <input 
            className="w-full h-12 px-4 rounded-xl bg-white/10 border border-gold/10 focus:border-gold outline-none transition-all text-ivory" 
            placeholder="Full Name" 
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input 
            className="w-full h-12 px-4 rounded-xl bg-white/10 border border-gold/10 focus:border-gold outline-none transition-all text-ivory" 
            placeholder="Email Address" 
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input 
            className="w-full h-12 px-4 rounded-xl bg-white/10 border border-gold/10 focus:border-gold outline-none transition-all text-ivory" 
            type="password" 
            placeholder="Create Password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          
          <div className="flex gap-4 mb-4">
            <button
              type="button"
              onClick={() => setRole('USER')}
              className={`flex-1 py-2 rounded-xl border transition-all text-xs font-bold uppercase tracking-widest ${role === 'USER' ? 'bg-gold text-maroon border-gold' : 'border-gold/20 text-gold/60'}`}
            >
              Devotee
            </button>
            <button
              type="button"
              onClick={() => setRole('PANDIT')}
              className={`flex-1 py-2 rounded-xl border transition-all text-xs font-bold uppercase tracking-widest ${role === 'PANDIT' ? 'bg-gold text-maroon border-gold' : 'border-gold/20 text-gold/60'}`}
            >
              Pandit Ji
            </button>
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 gold-gradient border-none text-lg hover:scale-[1.02] transition-transform text-maroon font-bold"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </Button>
        </form>
        
        <p className="mt-6 text-center text-gold/40 text-sm">
          Already have an account? <Link href="/login" className="text-gold cursor-pointer hover:underline">Login Now</Link>
        </p>
      </div>
    </main>
  )
}
