'use client'
import { useState, useCallback } from 'react'
import { PinPad } from '@/components/pin-pad'
import { QrDisplay } from '@/components/qr-display'
import QRCode from 'qrcode'

type State = 'pin' | 'qr'

export default function AdminStampPage() {
  const [state, setState] = useState<State>('pin')
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [expiresAt, setExpiresAt] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handlePin = useCallback(async (pin: string) => {
    setLoading(true); setError('')
    const res = await fetch('/api/stamp/generate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ pin }),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error); setLoading(false); return }

    const dataUrl = await QRCode.toDataURL(data.qrUrl, { width: 300 })
    setQrDataUrl(dataUrl)
    setExpiresAt(Date.now() + data.expiresIn * 1000)
    setState('qr')
    setLoading(false)
  }, [])

  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6">
      <h1 className="text-lg font-bold mb-6">Add Stamp</h1>

      {state === 'pin' && (
        <PinPad onComplete={handlePin} loading={loading} error={error} />
      )}

      {state === 'qr' && (
        <div className="text-center">
          <QrDisplay qrDataUrl={qrDataUrl} expiresAt={expiresAt} label="Customer scans this" />
          <button
            onClick={() => { setState('pin'); setError('') }}
            className="mt-6 bg-green-700 px-6 py-3 rounded-xl font-semibold"
          >
            + Add New Stamp
          </button>
        </div>
      )}
    </main>
  )
}
