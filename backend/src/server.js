import { createApp } from './app.js'

process.env.TZ ||= 'Asia/Jakarta'

const por = process.env.PORT || 5000

createApp().listen(por, () => {
  console.log(`Backend Tiketan jalan di http://localhost:${por}`)
})
