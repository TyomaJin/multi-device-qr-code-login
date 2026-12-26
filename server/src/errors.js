export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

// every error leaves the API as { error: message }
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message })
  // body-parser errors carry a 4xx status
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'Invalid request' })
  }
  console.error(err)
  res.status(500).json({ error: 'Server error' })
}
