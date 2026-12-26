export type KioskMode = 'kiosk' | 'camera'

// "phone" is the personal app; the other modes are public kiosks
export type Mode = 'phone' | KioskMode

// what a kiosk sends to identify itself
export interface KioskDevice {
  deviceUuid: string
  mode: KioskMode
}

// logged-in user as kept on the phone
export interface User {
  name: string
  token: string
}

// kiosk login session: id goes into the QR code, secret stays on the kiosk
export interface KioskSession {
  id: string
  secret: string
}
