import { useState } from 'react'
import type { KioskDevice } from '../shared/types.ts'
import DeviceGate from './DeviceGate.tsx'
import LoginScreen from './LoginScreen.tsx'
import WelcomeScreen from './WelcomeScreen.tsx'

export default function KioskApp({ device }: { device: KioskDevice }) {
  const [userName, setUserName] = useState<string | null>(null)

  return (
    <DeviceGate device={device}>
      {userName ? (
        <WelcomeScreen userName={userName} onLogout={() => setUserName(null)} />
      ) : (
        <LoginScreen device={device} onLogin={setUserName} />
      )}
    </DeviceGate>
  )
}
