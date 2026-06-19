'use client'
import { useState, useCallback } from 'react'
import { QrScanner } from '@/components/qr-scanner'

type State = 'scan' | 'success' | 'error'

export default function AdminRedeemPage() {
  const [scanState, setScanState] = useState<State>('scan')
  const [message, setMessage] = useState('')

  const handleScan = useCallback(async (url: string) => {
    const token = url.split('/').at(-1)
    if (!token) return

    const res = await fetch('/api/redeem/confirm', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token }),
    })
    const data = await res.json()

    if (res.ok) {
      setMessage(`✓ Redeemed — ${data.rewardName}`)
      setScanState('success')
    } else {
      setMessage(data.error)
      setScanState('error')
    }
  }, [])

  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center p-6">
      <h1 className="text-lg font-bold mb-6">Scan Redemption QR</h1>

      {scanState === 'scan' && <QrScanner onScan={handleScan} active={true} />}

      {scanState === 'success' && (
        <div className="text-center">
          <p className="text-green-400 text-xl font-bold mb-4">{message}</p>
          <button onClick={() => setScanState('scan')} className="bg-gray-700 px-6 py-3 rounded-xl">
            Scan Another
          </button>
        </div>
      )}

      {scanState === 'error' && (
        <div className="text-center">
          <p className="text-red-400 text-xl font-bold mb-4">{message}</p>
          <button onClick={() => setScanState('scan')} className="bg-gray-700 px-6 py-3 rounded-xl">
            Try Again
          </button>
        </div>
      )}
    </main>
  )
}
