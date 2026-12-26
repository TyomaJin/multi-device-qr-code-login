import type { KioskDevice, KioskSession, User } from './types.ts'

const UNAVAILABLE = 'Server unavailable'

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export const errorMessage = (err: unknown): string => (err instanceof Error ? err.message : UNAVAILABLE)

async function post<T>(path: string, body: object = {}, token?: string): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error(UNAVAILABLE)
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(data.error ?? UNAVAILABLE, res.status)
  return data as T
}

// every server endpoint, with its request and response types
export const api = {
  register: (name: string, barcode: string) => post<User>('/users', { name, barcode }),
  login: (barcode: string) => post<User>('/login', { barcode }),
  logout: (token: string) => post('/logout', {}, token),

  kiosk: {
    device: (device: KioskDevice) => post<{ name: string }>('/kiosk/device', device),
    login: (barcode: string, device: KioskDevice) =>
      post<{ name: string }>('/login', { ...device, barcode, kiosk: true }),
    createSession: (device: KioskDevice) => post<KioskSession>('/kiosk/sessions', device),
    status: (session: KioskSession) => post<{ name: string | null }>('/kiosk/status', session),
    cancel: (session: KioskSession) => post('/kiosk/cancel', session),
    check: (id: string) => post('/kiosk/check', { id }),
    approve: (id: string, token: string) => post('/kiosk/approve', { id }, token),
  },
}
