import type { KioskDevice } from '../shared/types.ts'
import KioskApp from './KioskApp.tsx'

// Placeholder: behaves exactly like the regular kiosk until the camera login is defined
export default function CameraKioskApp({ device }: { device: KioskDevice }) {
  return <KioskApp device={device} />
}
