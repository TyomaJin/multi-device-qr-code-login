import { QRCodeSVG } from 'qrcode.react'
import { buildKioskLink } from '../shared/kioskLink.ts'
import type { KioskDevice } from '../shared/types.ts'
import { useQrSession } from './useQrSession.ts'

interface QrLoginProps {
  device: KioskDevice
  onLogin: (userName: string) => void
}

export default function QrLogin({ device, onLogin }: QrLoginProps) {
  const sessionId = useQrSession(device, onLogin)

  return (
    <div className="qr">
      {sessionId ? (
        <QRCodeSVG
          value={buildKioskLink(__PHONE_URL__ || window.location.origin, sessionId)}
          size={220}
          marginSize={2}
        />
      ) : (
        <p>Loading QR code…</p>
      )}
      <p>Point your phone camera at the code, scan it in the app, or enter your code</p>
    </div>
  )
}
