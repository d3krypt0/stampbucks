'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  async function login() {
    setLoading(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(false); return }
    router.push('/admin')
  }

  return (
    <main className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
      <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-sm text-white">
        <h1 className="text-lg font-bold mb-4">Cafe Admin Login</h1>
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)}
          className="w-full bg-gray-700 rounded-xl p-3 mb-3 text-white placeholder-gray-400" />
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}
          className="w-full bg-gray-700 rounded-xl p-3 mb-3 text-white placeholder-gray-400" />
        {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
        <button onClick={login} disabled={loading}
          className="w-full bg-green-700 py-3 rounded-xl font-semibold disabled:opacity-50">
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </div>
    </main>
  )
}
