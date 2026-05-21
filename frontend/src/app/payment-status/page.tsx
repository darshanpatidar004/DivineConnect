'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Navbar } from '@/components/shared/Navbar'
import { motion } from 'framer-motion'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

function PaymentStatusContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const txnId = searchParams.get('txnId')
  const bookingId = searchParams.get('bookingId')
  
  const [status, setStatus] = useState<'loading' | 'success' | 'failed'>('loading')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!txnId || !bookingId) {
      setStatus('failed')
      setError('Missing transaction information')
      return
    }

    const checkStatus = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/payments/status?transactionId=${txnId}&bookingId=${bookingId}`)
        const data = await res.json()
        
        if (data.success) {
          setStatus('success')
        } else {
          setStatus('failed')
          setError(data.code || 'Payment was not successful')
        }
      } catch (err) {
        console.error(err)
        setStatus('failed')
        setError('Failed to verify payment status')
      }
    }

    checkStatus()
  }, [txnId, bookingId])

  return (
    <div className="pt-40 container mx-auto px-6 text-center">
      <div className="max-w-md mx-auto p-12 rounded-[3rem] bg-white/5 border border-gold/10 backdrop-blur-xl">
        {status === 'loading' && (
          <div className="space-y-6">
            <Loader2 className="h-16 w-16 text-gold animate-spin mx-auto" />
            <h2 className="text-3xl font-bold text-ivory">Verifying Payment</h2>
            <p className="text-gold/40">Please wait while we confirm your transaction with PhonePe...</p>
          </div>
        )}

        {status === 'success' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
            <h2 className="text-3xl font-bold text-green-500">Payment Successful!</h2>
            <p className="text-green-500/60 font-light">
              Your spiritual booking has been confirmed. You can now access all details in your dashboard.
            </p>
            <Button 
              onClick={() => router.push(`/pandits/${searchParams.get('panditId') || ''}`)}
              className="w-full h-16 rounded-2xl gold-gradient text-maroon font-bold uppercase tracking-widest mt-8"
            >
              Back to Profile
            </Button>
          </motion.div>
        )}

        {status === 'failed' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <XCircle className="h-16 w-16 text-red-500 mx-auto" />
            <h2 className="text-3xl font-bold text-red-500">Payment Failed</h2>
            <p className="text-red-500/60 font-light">
              {error || 'Something went wrong during the transaction.'}
            </p>
            <Button 
              onClick={() => router.back()}
              className="w-full h-16 rounded-2xl border border-gold/20 text-gold font-bold uppercase tracking-widest mt-8"
            >
              Try Again
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default function PaymentStatusPage() {
  return (
    <main className="min-h-screen bg-temple-black">
      <Navbar />
      <Suspense fallback={<div className="pt-40 text-center text-gold">Loading...</div>}>
        <PaymentStatusContent />
      </Suspense>
    </main>
  )
}
