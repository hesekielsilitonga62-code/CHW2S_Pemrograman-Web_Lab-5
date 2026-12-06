import { Router } from 'express'
import { qry } from '../../db.js'
import { fail } from '../../utils/http.js'
import { cmp } from '../../utils/layout.js'
import { at, key } from '../../utils/schedule.js'

const SEL = `
SELECT t.transaction_id, t.booking_code AS id, u.full_name AS "userName", m.title AS "movieTitle", m.duration_minutes AS duration,
  c.name AS cinema, s.name AS studio, to_char(st.show_date, 'YYYY-MM-DD') AS date, st.show_time AS time,
  array_agg(ts.seat_code) AS seats, t.status, t.total_amount AS total, t.payment_method AS method, t.validated_at AS "validatedAt"
FROM transactions t
JOIN users u ON u.user_id = t.user_id
JOIN showtimes st ON st.showtime_id = t.showtime_id
JOIN movies m ON m.movie_id = st.movie_id
JOIN studios s ON s.studio_id = st.studio_id
JOIN cinemas c ON c.cinema_id = s.cinema_id
JOIN transaction_seats ts ON ts.transaction_id = t.transaction_id
WHERE upper(t.booking_code) = upper($1)
GROUP BY t.transaction_id, u.user_id, st.showtime_id, m.movie_id, s.studio_id, c.cinema_id`

// Keabsahan tiket: harus lunas, belum dipakai, dan jadwalnya hari ini serta belum selesai tayang.
const judge = (row, now = new Date()) => {
  if (row.status === 'pending') return ['belum_dibayar', 'Tiket belum dibayar.']
  if (row.status === 'batal') return ['dibatalkan', 'Tiket sudah dibatalkan.']
  if (row.validatedAt) return ['sudah_digunakan', 'Tiket ini sudah pernah digunakan untuk masuk.']
  const start = at(row.date, row.time)
  const end = new Date(start.getTime() + row.duration * 60000)
  if (now > end) return ['kedaluwarsa', 'Film pada jadwal tiket ini sudah selesai tayang.']
  if (row.date > key(now)) return ['belum_waktunya', 'Jadwal tiket ini bukan hari ini.']
  return ['valid', 'Tiket valid.']
}

const out = (row) => {
  const [verdict, message] = judge(row)
  const { transaction_id, ...tik } = row
  return { valid: verdict === 'valid', verdict, message, ticket: { ...tik, seats: [...tik.seats].sort(cmp) } }
}

export default () => {
  const rou = Router()

  // Cek keabsahan tiket lewat kode booking. Kirim { use: true } untuk menandai tiket sudah dipakai masuk.
  rou.post('/validate', async (req, res) => {
    const code = String(req.body.code || '').trim()
    if (!code || code.length > 30) return fail(res, 400, 'Kode booking wajib diisi.')
    const [row] = await qry(SEL, [code])
    if (!row) {
      return res.json({ valid: false, verdict: 'tidak_ditemukan', message: 'Kode booking tidak ditemukan.', ticket: null })
    }
    const res1 = out(row)
    if (req.body.use !== true || !res1.valid) return res.json(res1)

    const [upd] = await qry(
      "UPDATE transactions SET validated_at = NOW() WHERE transaction_id = $1 AND validated_at IS NULL AND status = 'selesai' RETURNING validated_at",
      [row.transaction_id],
    )
    if (!upd) return res.json(out({ ...row, validatedAt: new Date() }))
    res.json({ ...res1, valid: false, verdict: 'sudah_digunakan', used: true, message: 'Tiket valid dan sudah ditandai digunakan.', ticket: { ...res1.ticket, validatedAt: upd.validated_at } })
  })

  return rou
}
