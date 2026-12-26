import type { KioskDevice, Mode } from './shared/types.ts'

export type Launch = { mode: 'phone' } | ({ mode: Exclude<Mode, 'phone'> } & KioskDevice)

// which app to start, decided by the URL the page was opened with
export function parseLaunch(search: string): Launch {
  const params = new URLSearchParams(search)
  const mode = params.get('mode')
  if (mode !== 'kiosk' && mode !== 'camera') return { mode: 'phone' }
  return { mode, deviceUuid: params.get('deviceUuid') ?? '' }
}
