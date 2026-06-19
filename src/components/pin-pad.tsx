'use client'
import { useState } from 'react'

interface PinPadProps {
  onComplete: (pin: string) => void
  loading?: boolean
  error?: string
}

export function PinPad({ onComplete, loading, error }: PinPadProps) {
  const [pin, setPin] = useState('')

  const handleKey = (key: string) => {
    if (loading) return
    if (key === 'DEL') { setPin(p => p.slice(0, -1)); return }
    if (pin.length >= 4) return
    const next = pin + key
    setPin(next)
    if (next.length === 4) onComplete(next)
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-3">
        {[0, 1, 2, 3].map(i => (
          <div
            key={i}
            className="w-4 h-4 rounded-full border-2"
            style={{ background: i < pin.length ? 'white' : 'transparent', borderColor: 'white' }}
          />
        ))}
      </div>
      {error && <p className="text-red-400 text-sm">{error}</p>}
      <div className="grid grid-cols-3 gap-2 w-48">
        {['1','2','3','4','5','6','7','8','9','','0','DEL'].map((key) => (
          <button
            key={key}
            disabled={!key || loading}
            onClick={() => key && handleKey(key)}
            className="h-12 rounded-lg text-white font-medium disabled:opacity-0"
            style={{ background: key ? 'rgba(255,255,255,0.1)' : 'transparent' }}
          >
            {key}
          </button>
        ))}
      </div>
    </div>
  )
}
