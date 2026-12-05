import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { qry } from '../db.js'
import { need } from '../middleware/need.js'
import { fail } from '../utils/http.js'

const pub = (usr) => ({
  id: usr.user_id,
  name: usr.full_name,
  email: usr.email,
  membership: usr.membership_tier,
  role: usr.role,
})

const mas = async (usr) => {
  const tok = randomUUID()
  await qry('INSERT INTO sessions (token, user_id) VALUES ($1, $2)', [tok, usr.user_id])
  return { token: tok, user: pub(usr) }
}

export default () => {
  const rou = Router()

  rou.post('/register', async (req, res) => {
    const nam = String(req.body.name || '').trim()
    const ema = String(req.body.email || '').trim().toLowerCase()
    const pas = String(req.body.password || '')
    if (nam.length < 2 || nam.length > 100) return fail(res, 400, 'Nama harus 2 sampai 100 karakter.')
    if (!/^\S+@\S+\.\S+$/.test(ema)) return fail(res, 400, 'Email tidak valid.')
    if (pas.length < 6) return fail(res, 400, 'Password minimal 6 karakter.')
    const [has] = await qry('SELECT 1 FROM users WHERE email = $1', [ema])
    if (has) return fail(res, 409, 'Email sudah terdaftar.')
    const [usr] = await qry(
      "INSERT INTO users (full_name, email, role, membership_tier, password) VALUES ($1, $2, 'customer', 'Regular', $3) RETURNING *",
      [nam, ema, pas],
    )
    res.status(201).json(await mas(usr))
  })

  rou.post('/login', async (req, res) => {
    const ema = String(req.body.email || '').trim().toLowerCase()
    const [usr] = await qry('SELECT * FROM users WHERE email = $1', [ema])
    if (!usr || usr.password !== String(req.body.password || '')) {
      return fail(res, 401, 'Email atau password salah.')
    }
    res.json(await mas(usr))
  })

  rou.post('/forgot-password', async (req, res) => {
    const ema = String(req.body.email || '').trim().toLowerCase()
    const pas = String(req.body.password || '')
    if (!/^\S+@\S+\.\S+$/.test(ema)) return fail(res, 400, 'Email tidak valid.')
    if (pas.length < 6) return fail(res, 400, 'Password minimal 6 karakter.')
    const [usr] = await qry('UPDATE users SET password = $1 WHERE email = $2 RETURNING user_id', [pas, ema])
    if (!usr) return fail(res, 404, 'Email tidak terdaftar.')
    await qry('DELETE FROM sessions WHERE user_id = $1', [usr.user_id])
    res.json({ ok: true, message: 'Password berhasil diganti. Silakan login.' })
  })

  rou.get('/me', need, (req, res) => res.json({ user: pub(req.user) }))

  rou.patch('/me', need, async (req, res) => {
    const nam = String(req.body.name || '').trim()
    if (nam.length < 2 || nam.length > 100) return fail(res, 400, 'Nama harus 2 sampai 100 karakter.')
    const [usr] = await qry('UPDATE users SET full_name = $1 WHERE user_id = $2 RETURNING *', [nam, req.user.user_id])
    res.json({ user: pub(usr) })
  })

  rou.post('/logout', need, async (req, res) => {
    await qry('DELETE FROM sessions WHERE token = $1', [req.token])
    res.json({ ok: true })
  })

  return rou
}
