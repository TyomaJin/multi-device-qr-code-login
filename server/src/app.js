import express from 'express'
import { errorHandler } from './errors.js'
import { accountsRouter } from './routes/accounts.js'
import { kioskRouter } from './routes/kiosk.js'

export const app = express()

app.disable('x-powered-by')
app.use(express.json({ limit: '10kb' }))
app.use('/api', accountsRouter)
app.use('/api/kiosk', kioskRouter)
app.use(errorHandler)
