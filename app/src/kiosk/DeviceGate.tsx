import type { ReactNode } from 'react'
import type { KioskDevice } from '../shared/types.ts'
import { useDeviceName } from './useDeviceName.ts'

// shows the kiosk only if the server knows this device
export default function DeviceGate({ device, children }: { device: KioskDevice; children: ReactNode }) {
  const { name, error } = useDeviceName(device)

  if (name === null) {
    return <main className="kiosk">{error ? <p className="error">{error}</p> : <p>Loading…</p>}</main>
  }

  return (
    <>
      <main className="kiosk">{children}</main>
      <footer>{name}</footer>
    </>
  )
}
