import { networkInterfaces } from 'node:os'
import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const PORT = 5173

// address of the dev server as seen from a phone
function lanUrl(): string {
  const address = Object.entries(networkInterfaces())
    .filter(([name]) => !/vethernet|virtual|vmware|wsl|docker/i.test(name))
    .flatMap(([, list]) => list ?? [])
    .find((a) => a.family === 'IPv4' && !a.internal)?.address
  return `https://${address ?? 'localhost'}:${PORT}`
}

export default defineConfig(({ command }) => ({
  // HTTPS is required for camera access from a phone
  plugins: [react(), basicSsl()],
  define: {
    // address put into the kiosk QR code; empty means "the address the kiosk was opened at"
    __PHONE_URL__: JSON.stringify(process.env.CLIENT_URL ?? (command === 'serve' ? lanUrl() : '')),
  },
  server: {
    host: true,
    port: PORT,
    strictPort: true,
    // API_URL points the dev server at an API on another address
    proxy: { '/api': process.env.API_URL ?? 'http://127.0.0.1:3001' },
  },
}))
