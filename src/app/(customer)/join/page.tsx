'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Step = 'phone' | 'otp'

export default function JoinPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const supabase = createClient()

  async function sendOtp() {
    setLoading(true); setError('')
    const { error } = await supabase.auth.signInWithOtp({ phone })
    if (error) { setError(error.message); setLoading(false); return }
    setStep('otp'); setLoading(false)
  }

  async function verifyOtp() {
    setLoading(true); setError('')
    const { data, error } = await supabase.auth.verifyOtp({ phone, token: otp, type: 'sms' })
    if (error) { setError(error.message); setLoading(false); return }

    if (data.user) {
      await supabase.from('customers').upsert({ id: data.user.id, phone })
    }
    router.push('/card')
  }

  return (
    <main className="min-h-screen card-bg flex flex-col items-center justify-center p-6">
      <div className="bg-white/10 rounded-2xl p-6 w-full max-w-sm text-white">
        <h1 className="text-xl font-bold mb-1">Join loyalty program</h1>
        <p className="text-sm opacity-70 mb-6">Enter your phone number to get started</p>

        {step === 'phone' ? (
          <>
            <input
              type="tel"
              placeholder="+63 912 345 6789"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full bg-white/10 rounded-xl p-3 text-white placeholder-white/40 mb-3"
            />
            {error && <p className="text-red-300 text-sm mb-3">{error}</p>}
            <button
              onClick={sendOtp}
              disabled={loading || !phone}
              className="w-full btn-primary py-3 rounded-xl font-semibold disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </>
        ) : (
          <>
            <p className="text-sm opacity-70 mb-3">Enter the 6-digit code sent to {phone}</p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={e => setOtp(e.target.value)}
              className="w-full bg-white/10 rounded-xl p-3 text-white placeholder-white/40 mb-3 text-center text-2xl tracking-widest"
            />
            {error && <p className="text-red-300 text-sm mb-3">{error}</p>}
            <button
              onClick={verifyOtp}
              disabled={loading || otp.length < 6}
              className="w-full btn-primary py-3 rounded-xl font-semibold disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify'}
            </button>
            <button onClick={() => { setStep('phone'); setOtp('') }} className="w-full mt-2 text-sm opacity-60 py-2">
              ← Back
            </button>
          </>
        )}
      </div>
    </main>
  )
}
