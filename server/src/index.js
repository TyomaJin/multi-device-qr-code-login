import { app } from './app.js'
import { config } from './config.js'

app.listen(config.port, config.host, (error) => {
  if (error) throw error
  console.log(`API: http://localhost:${config.port}`)
})
