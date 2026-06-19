'use client'
import { useEffect, useRef } from 'react'

interface QrScannerProps {
  onScan: (result: string) => void
  active: boolean
}

export function QrScanner({ onScan, active }: QrScannerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const scannerRef = useRef<any>(null)

  useEffect(() => {
    if (!active || !containerRef.current) return

    const startScanner = async () => {
      const { Html5QrcodeScanner } = await import('html5-qrcode')
      scannerRef.current = new Html5QrcodeScanner(
        'qr-reader',
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      )
      scannerRef.current.render(
        (decodedText: string) => onScan(decodedText),
        () => {}
      )
    }
    startScanner()

    return () => {
      scannerRef.current?.clear().catch(() => {})
    }
  }, [active, onScan])

  return <div ref={containerRef}><div id="qr-reader" /></div>
}
