import { type FormEvent, useState } from 'react'
import { api, errorMessage } from '../shared/api.ts'
import { BARCODE_LENGTH, digitsOnly } from '../shared/barcode.ts'
import type { User } from '../shared/types.ts'

interface AuthFormProps {
  initialError: string
  confirmsKiosk: boolean
  onLogin: (user: User) => void
}

export default function AuthForm({ initialError, confirmsKiosk, onLogin }: AuthFormProps) {
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [barcode, setBarcode] = useState('')
  const [error, setError] = useState(initialError)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      onLogin(await (isRegister ? api.register(name, barcode) : api.login(barcode)))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  function switchForm() {
    setIsRegister(!isRegister)
    setError('')
  }

  return (
    <main>
      <h1>{isRegister ? 'Registration' : 'Sign in'}</h1>
      {confirmsKiosk && <p>Sign in to confirm the kiosk login</p>}
      <form onSubmit={submit}>
        {isRegister && (
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        )}
        <input
          placeholder="6-digit code"
          inputMode="numeric"
          autoComplete="off"
          maxLength={BARCODE_LENGTH}
          pattern={`\\d{${BARCODE_LENGTH}}`}
          value={barcode}
          onChange={(e) => setBarcode(digitsOnly(e.target.value))}
          required
        />
        <button disabled={busy}>{isRegister ? 'Create account' : 'Sign in'}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <button className="link" onClick={switchForm}>
        {isRegister ? 'I already have an account' : 'Register'}
      </button>
    </main>
  )
}
