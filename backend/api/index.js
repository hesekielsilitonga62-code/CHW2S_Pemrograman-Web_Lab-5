import { createApp } from '../src/app.js'

process.env.TZ ||= 'Asia/Jakarta'

const app = createApp()
app.get('/', (req, res) => res.json({ ok: true, message: 'Tiketan API aktif' }))

export default app