import { useState } from 'react'
import type { User } from '../shared/types.ts'

const KEY = 'user'

function load(): User | null {
  try {
    const user = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return typeof user?.name === 'string' && typeof user.token === 'string' ? user : null
  } catch {
    return null
  }
}

// the logged-in user, remembered between visits
export function useStoredUser() {
  const [user, setUser] = useState(load)

  function saveUser(next: User | null) {
    if (next) localStorage.setItem(KEY, JSON.stringify(next))
    else localStorage.removeItem(KEY)
    setUser(next)
  }

  return [user, saveUser] as const
}
