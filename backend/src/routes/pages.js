import { Router } from 'express'
import { abo, con } from '../content.js'
import { qry } from '../db.js'
import { fail } from '../utils/http.js'

export default () => {
  const rou = Router()

  rou.get('/about', (req, res) => res.json(abo))

  rou.get('/contact', (req, res) => res.json(con))

  rou.post('/contact', async (req, res) => {
    const nam = String(req.body.name || '').trim()
    const ema = String(req.body.email || '').trim()
    const mes = String(req.body.message || '').trim()
    if (nam.length < 2 || nam.length > 60) return fail(res, 400, 'Nama harus 2 sampai 60 karakter.')
    if (!/^\S+@\S+\.\S+$/.test(ema) || ema.length > 120) return fail(res, 400, 'Email tidak valid.')
    if (mes.length < 10 || mes.length > 2000) return fail(res, 400, 'Pesan harus 10 sampai 2000 karakter.')
    await qry('INSERT INTO contact_messages (full_name, email, message) VALUES ($1, $2, $3)', [nam, ema, mes])
    res.status(201).json({ ok: true, message: 'Pesan kamu sudah kami terima.' })
  })

  return rou
}
