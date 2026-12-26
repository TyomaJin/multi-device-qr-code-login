import { useState } from 'react'
import { api } from '../shared/api.ts'
import { clearKioskParam, parseKioskLink } from '../shared/kioskLink.ts'
import AuthForm from './AuthForm.tsx'
import Home from './Home.tsx'
import { useStoredUser } from './useStoredUser.ts'

export default function PhoneApp() {
  const [user, saveUser] = useStoredUser()
  // why the user was sent back to the login form
  const [notice, setNotice] = useState('')
  // kept here so that it survives the login screen
  const [sessionId, setSessionId] = useState(() => parseKioskLink(window.location.href))

  function closeKioskRequest() {
    clearKioskParam()
    setSessionId(null)
  }

  function forget(reason = '') {
    saveUser(null)
    setNotice(reason)
  }

  if (!user) {
    return (
      <AuthForm
        initialError={notice}
        confirmsKiosk={sessionId !== null}
        onLogin={(next) => {
          setNotice('')
          saveUser(next)
        }}
      />
    )
  }

  return (
    <main>
      <Home
        user={user}
        sessionId={sessionId}
        onSession={setSessionId}
        onSessionClose={closeKioskRequest}
        onLogout={() => {
          api.logout(user.token).catch(() => {})
          forget()
        }}
        onExpired={() => forget('Please sign in again')}
      />
    </main>
  )
}
