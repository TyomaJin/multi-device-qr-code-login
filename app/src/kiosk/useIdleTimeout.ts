import { useEffect, useEffectEvent } from 'react'

const ACTIVITY = ['pointerdown', 'pointermove', 'keydown']

// calls onIdle after a period without any activity
export function useIdleTimeout(onIdle: () => void, ms: number): void {
  const idle = useEffectEvent(onIdle)

  useEffect(() => {
    let timer: number | undefined
    const restart = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => idle(), ms)
    }
    ACTIVITY.forEach((name) => window.addEventListener(name, restart))
    restart()
    return () => {
      clearTimeout(timer)
      ACTIVITY.forEach((name) => window.removeEventListener(name, restart))
    }
  }, [ms])
}
