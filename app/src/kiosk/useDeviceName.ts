import { useEffect, useState } from 'react'
import { api, ApiError, errorMessage } from '../shared/api.ts'
import type { KioskDevice } from '../shared/types.ts'

const RETRY_MS = 3000

// asks the server whether this device is registered; name stays null until it says yes
export function useDeviceName(device: KioskDevice) {
  const [name, setName] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let stopped = false
    let timer: number | undefined

    async function check() {
      try {
        const result = await api.kiosk.device(device)
        if (!stopped) setName(result.name)
      } catch (err) {
        if (stopped) return
        const unknown = err instanceof ApiError && err.status === 403
        setError(unknown ? errorMessage(err) : 'Server unavailable')
        // an unknown device stays unknown until reloaded; other failures are temporary
        if (!unknown) timer = window.setTimeout(check, RETRY_MS)
      }
    }

    check()
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [device])

  return { name, error }
}
