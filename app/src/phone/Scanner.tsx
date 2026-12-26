import QrScanner from 'qr-scanner'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

interface ScannerProps {
  onScan: (text: string) => void
  onCancel: () => void
}

export default function Scanner({ onScan, onCancel }: ScannerProps) {
  const video = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState('')
  const scan = useEffectEvent(onScan)

  useEffect(() => {
    let stopped = false
    const scanner = new QrScanner(video.current!, (result) => scan(result.data), {
      preferredCamera: 'environment',
      highlightScanRegion: true,
      returnDetailedScanResult: true,
    })
    scanner.start().catch(() => {
      if (stopped) return
      setError(
        window.isSecureContext
          ? 'No camera access. Allow it in your browser settings.'
          : 'The camera works only over HTTPS',
      )
    })
    return () => {
      stopped = true
      scanner.destroy()
    }
  }, [])

  return (
    <>
      <div className="scanner">
        <video ref={video} muted playsInline />
      </div>
      {error && <p className="error">{error}</p>}
      <button onClick={onCancel}>Cancel</button>
    </>
  )
}
