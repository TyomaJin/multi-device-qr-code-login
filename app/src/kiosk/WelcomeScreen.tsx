import { useIdleTimeout } from './useIdleTimeout.ts'

const IDLE_MS = 30_000

export default function WelcomeScreen({ userName, onLogout }: { userName: string; onLogout: () => void }) {
  useIdleTimeout(onLogout, IDLE_MS)

  return (
    <>
      <h1>Hello, {userName}</h1>
      <button onClick={onLogout}>Sign out</button>
    </>
  )
}
