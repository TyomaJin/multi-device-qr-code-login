import { useState } from 'react'
import { parseKioskLink } from '../shared/kioskLink.ts'
import type { User } from '../shared/types.ts'
import ConfirmKioskLogin from './ConfirmKioskLogin.tsx'
import Scanner from './Scanner.tsx'

interface HomeProps {
  user: User
  sessionId: string | null
  onSession: (id: string) => void
  onSessionClose: () => void
  onLogout: () => void
  onExpired: () => void
}

export default function Home({ user, sessionId, onSession, onSessionClose, onLogout, onExpired }: HomeProps) {
  const [scanning, setScanning] = useState(false)
  const [message, setMessage] = useState('')

  function startScan() {
    setMessage('')
    setScanning(true)
  }

  function handleScan(text: string) {
    setScanning(false)
    const id = parseKioskLink(text)
    if (id) onSession(id)
    else setMessage('This is not a kiosk QR code')
  }

  if (scanning) return <Scanner onScan={handleScan} onCancel={() => setScanning(false)} />

  if (sessionId) {
    return (
      <ConfirmKioskLogin
        key={sessionId}
        sessionId={sessionId}
        user={user}
        onClose={(result) => {
          setMessage(result)
          onSessionClose()
        }}
        onExpired={onExpired}
      />
    )
  }

  return (
    <>
      <h1>Hello, {user.name}</h1>
      <button onClick={startScan}>Scan kiosk QR code</button>
      {message && <p>{message}</p>}
      <button className="link" onClick={onLogout}>
        Sign out
      </button>
    </>
  )
}
