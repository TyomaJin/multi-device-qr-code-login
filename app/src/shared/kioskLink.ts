const PARAM = 'kiosk'

export function buildKioskLink(baseUrl: string, sessionId: string): string {
  const url = new URL('/', baseUrl)
  url.searchParams.set(PARAM, sessionId)
  return url.href
}

// session id from a kiosk QR link, or null if the text is not one
export function parseKioskLink(text: string): string | null {
  try {
    return new URL(text).searchParams.get(PARAM)
  } catch {
    return null
  }
}

export function clearKioskParam(): void {
  const url = new URL(window.location.href)
  url.searchParams.delete(PARAM)
  window.history.replaceState(null, '', url)
}
