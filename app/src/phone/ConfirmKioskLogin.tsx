import { useEffect, useEffectEvent, useState } from 'react'
import { api, ApiError, errorMessage } from '../shared/api.ts'
import type { User } from '../shared/types.ts'

interface ConfirmKioskLoginProps {
  sessionId: string
  user: User
  // result is the message to show afterwards, empty if cancelled
  onClose: (result: string) => void
  onExpired: () => void
}

export default function ConfirmKioskLogin({ sessionId, user, onClose, onExpired }: ConfirmKioskLoginProps) {
  const [checked, setChecked] = useState(false)
  const [busy, setBusy] = useState(false)
  const reject = useEffectEvent((err: unknown) => onClose(errorMessage(err)))

  // do not offer to confirm a code that is no longer valid
  useEffect(() => {
    let stale = false
    api.kiosk.check(sessionId).then(
      () => {
        if (!stale) setChecked(true)
      },
      (err: unknown) => {
        if (!stale) reject(err)
      },
    )
    return () => {
      stale = true
    }
  }, [sessionId])

  async function approve() {
    // a second tap would be answered with "code is stale" and hide the success
    setBusy(true)
    try {
      await api.kiosk.approve(sessionId, user.token)
      onClose('You are signed in on the kiosk')
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onExpired()
      onClose(errorMessage(err))
    }
  }

  if (!checked) return <p>Checking the QR code…</p>

  return (
    <>
      <p>
        Sign in on the kiosk as <b>{user.name}</b>? Confirm only if the kiosk is in front of you.
      </p>
      <button onClick={approve} disabled={busy}>
        Confirm
      </button>
      <button className="link" onClick={() => onClose('')}>
        Cancel
      </button>
    </>
  )
}
