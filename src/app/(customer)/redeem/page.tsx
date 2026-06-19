'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { QrDisplay } from '@/components/qr-display'
import QRCode from 'qrcode'

export default function RedeemPage() {
  const router = useRouter()
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [expiresAt, setExpiresAt] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function generate() {
      const res = await fetch('/api/redeem/generate', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) { setError(data.error); setLoading(false); return }

      const dataUrl = await QRCode.toDataURL(data.qrUrl, { width: 300 })
      setQrDataUrl(dataUrl)
      setExpiresAt(Date.now() + data.expiresIn * 1000)
      setLoading(false)
    }
    generate()
  }, [])

  if (loading) return (
    <main className="min-h-screen card-bg flex items-center justify-center">
      <p className="text-white">Generating QR...</p>
    </main>
  )

  if (error) return (
    <main className="min-h-screen card-bg flex flex-col items-center justify-center p-6 text-white text-center">
      <p className="text-red-300 mb-4">{error}</p>
      <button onClick={() => router.push('/card')} className="underline opacity-70">Back to card</button>
    </main>
  )

  return (
    <main className="min-h-screen card-bg flex flex-col items-center justify-center p-6">
      <div className="text-white text-center mb-4">
        <h1 className="text-xl font-bold">🎁 Redeem your reward</h1>
        <p className="text-sm opacity-70 mt-1">Show this QR code to the cashier</p>
      </div>
      <QrDisplay qrDataUrl={qrDataUrl} expiresAt={expiresAt} label="Show this to cashier" />
      <button onClick={() => router.push('/card')} className="mt-6 text-white/60 text-sm underline">
        ← Back to card
      </button>
    </main>
  )
}
