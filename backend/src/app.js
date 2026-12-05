import express from 'express'
import cors from 'cors'
import auth from './routes/auth.js'
import pages from './routes/pages.js'
import movies from './routes/movies.js'
import tickets from './routes/tickets.js'
import { fail, HttpError } from './utils/http.js'

export const createApp = () => {
  const app = express()
  app.use(cors())
  app.use(express.json())

  app.use('/api/auth', auth())
  app.use('/api/movies', movies())
  app.use('/api/tickets', tickets())
  app.use('/api', pages())
  app.use('/api', (req, res) => fail(res, 404, 'Endpoint tidak ditemukan.'))

  app.use((err, req, res, nex) => {
    if (err instanceof HttpError) return fail(res, err.status, err.message, err.extra)
    if (err.type === 'entity.parse.failed') return fail(res, 400, 'Format JSON tidak valid.')
    if (err.code === '23505') return fail(res, 409, 'Data sudah ada.')
    console.error(err)
    fail(res, 500, 'Terjadi kesalahan di server.')
  })

  return app
}
export default createApp()