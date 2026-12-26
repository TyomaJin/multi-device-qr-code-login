import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { parseLaunch } from './launch.ts'
import type { Mode } from './shared/types.ts'
import './style.css'

// loaded on demand: a kiosk does not need the scanner, a phone does not need the QR renderer
const PhoneApp = lazy(() => import('./phone/PhoneApp.tsx'))
const KioskApp = lazy(() => import('./kiosk/KioskApp.tsx'))
const CameraKioskApp = lazy(() => import('./kiosk/CameraKioskApp.tsx'))

const titles: Record<Mode, string> = { phone: 'Client', kiosk: 'Public Kiosk', camera: 'Camera Kiosk' }

const launch = parseLaunch(window.location.search)
document.title = titles[launch.mode]

function App() {
  if (launch.mode === 'phone') return <PhoneApp />
  if (launch.mode === 'camera') return <CameraKioskApp device={launch} />
  return <KioskApp device={launch} />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense>
      <App />
    </Suspense>
  </StrictMode>,
)
