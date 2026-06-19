'use client'
import { useEffect, useState } from 'react'

interface QrDisplayProps {
  qrDataUrl: string
  expiresAt: number
  label: string
}

export function QrDisplay({ qrDataUrl, expiresAt, label }: QrDisplayProps) {
  const [secondsLeft, setSecondsLeft] = useState(Math.floor((expiresAt - Date.now()) / 1000))

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft(s => Math.max(0, s - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [expiresAt])

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-sm opacity-70">{label}</p>
      <div className="bg-white rounded-xl p-3">
        <img src={qrDataUrl} alt="QR Code" className="w-48 h-48" />
      </div>
      <p className={`text-sm ${secondsLeft < 30 ? 'text-red-400' : 'text-gray-400'}`}>
        Expires in {mm}:{ss}
      </p>
    </div>
  )
}
