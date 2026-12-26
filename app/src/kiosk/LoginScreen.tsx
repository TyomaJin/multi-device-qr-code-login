import { type FormEvent, useState } from 'react'
import { api, errorMessage } from '../shared/api.ts'
import { BARCODE_LENGTH, digitsOnly } from '../shared/barcode.ts'
import type { KioskDevice } from '../shared/types.ts'
import QrLogin from './QrLogin.tsx'

interface LoginScreenProps {
  device: KioskDevice
  onLogin: (userName: string) => void
}

// unmounted on login, so a typed code or an error never carries over to the next person
export default function LoginScreen({ device, onLogin }: LoginScreenProps) {
  const [barcode, setBarcode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const { name } = await api.kiosk.login(barcode, device)
      onLogin(name)
    } catch (err) {
      setError(errorMessage(err))
      setBarcode('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h1>Sign in</h1>
      <QrLogin device={device} onLogin={onLogin} />
      <form onSubmit={submit}>
        <input
          aria-label="6-digit code"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          maxLength={BARCODE_LENGTH}
          value={barcode}
          onChange={(e) => setBarcode(digitsOnly(e.target.value))}
        />
        <button disabled={busy || barcode.length !== BARCODE_LENGTH}>Sign in</button>
      </form>
      {error && <p className="error">{error}</p>}
    </>
  )
}
