import { useEffect, useEffectEvent, useState } from 'react'
import { api } from '../shared/api.ts'
import type { KioskDevice, KioskSession } from '../shared/types.ts'

const POLL_MS = 1500

// keeps one login session alive and reports who approved it; returns the id to show as a QR code
export function useQrSession(device: KioskDevice, onLogin: (userName: string) => void): string | null {
  const [sessionId, setSessionId] = useState<string | null>(null)
  const login = useEffectEvent(onLogin)

  useEffect(() => {
    let stopped = false
    let timer: number | undefined
    let session: KioskSession | null = null

    // the login screen is gone (someone logged in, by QR or by code): kill the code
    const cancel = () => {
      if (session) api.kiosk.cancel(session).catch(() => {})
    }

    async function tick() {
      try {
        if (!session) {
          session = await api.kiosk.createSession(device)
          // the screen may have been left while the session was being created
          if (stopped) return cancel()
          setSessionId(session.id)
        } else {
          const { name } = await api.kiosk.status(session)
          if (name && !stopped) return login(name)
        }
      } catch {
        // expired or server unavailable: drop the code and request a new one
        session = null
        if (!stopped) setSessionId(null)
      }
      if (!stopped) timer = window.setTimeout(tick, POLL_MS)
    }

    tick()
    return () => {
      stopped = true
      clearTimeout(timer)
      cancel()
    }
  }, [device])

  return sessionId
}
