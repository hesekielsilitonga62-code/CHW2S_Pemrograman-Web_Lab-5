import { Router } from 'express'
import { qry } from '../../db.js'
import { fail } from '../../utils/http.js'
import { cmp } from '../../utils/layout.js'
import { par, sta } from '../../utils/schedule.js'

const SEL = `
SELECT t.booking_code AS id, u.full_name AS "userName", u.email AS "userEmail", m.movie_slug AS "movieId", m.title AS "movieTitle",
  c.name AS cinema, s.name AS studio, to_char(st.show_date, 'YYYY-MM-DD') AS date, st.show_time AS time,
  array_agg(ts.seat_code) AS seats, t.payment_method AS method, t.ticket_price AS "ticketPrice", t.service_fee AS "serviceFee",
  t.total_amount AS total, t.status, t.created_at AS "createdAt", t.paid_at AS "paidAt", t.validated_at AS "validatedAt"
FROM transactions t
JOIN users u ON u.user_id = t.user_id
JOIN showtimes st ON st.showtime_id = t.showtime_id
JOIN movies m ON m.movie_id = st.movie_id
JOIN studios s ON s.studio_id = st.studio_id
JOIN cinemas c ON c.cinema_id = s.cinema_id
JOIN transaction_seats ts ON ts.transaction_id = t.transaction_id`

const GRP = ' GROUP BY t.transaction_id, u.user_id, st.showtime_id, m.movie_id, s.studio_id, c.cinema_id'

const fix = (row) => ({ ...row, seats: [...row.seats].sort(cmp) })

export default () => {
  const rou = Router()

  rou.get('/transactions', async (req, res) => {
    const status = ['pending', 'selesai', 'batal'].includes(req.query.status) ? req.query.status : null
    const text = String(req.query.q || '').trim()
    const like = text ? `%${text.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%` : null
    const date = par(String(req.query.date || '')) ? String(req.query.date) : null
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100)
    const page = Math.max(Number(req.query.page) || 1, 1)

    const filt = `WHERE ($1::text IS NULL OR t.status = $1)
      AND ($2::text IS NULL OR t.booking_code ILIKE $2 OR u.full_name ILIKE $2 OR u.email ILIKE $2 OR m.title ILIKE $2)
      AND ($3::date IS NULL OR st.show_date = $3::date)`
    const arg = [status, like, date]

    const rows = await qry(
      `${SEL} ${filt}${GRP} ORDER BY t.created_at DESC, t.transaction_id DESC LIMIT $4 OFFSET $5`,
      [...arg, limit, (page - 1) * limit],
    )
    const [cnt] = await qry(
      `SELECT COUNT(*)::int AS n FROM transactions t JOIN users u ON u.user_id = t.user_id
       JOIN showtimes st ON st.showtime_id = t.showtime_id JOIN movies m ON m.movie_id = st.movie_id ${filt}`,
      arg,
    )
    const [sum] = await qry(
      `SELECT COUNT(*) FILTER (WHERE status = 'pending')::int AS pending, COUNT(*) FILTER (WHERE status = 'selesai')::int AS selesai,
         COUNT(*) FILTER (WHERE status = 'batal')::int AS batal, COALESCE(SUM(total_amount) FILTER (WHERE status = 'selesai'), 0)::bigint AS revenue
       FROM transactions`,
    )
    res.json({ transactions: rows.map(fix), total: cnt.n, page, limit, stats: { ...sum, revenue: Number(sum.revenue) } })
  })

  // Admin mengonfirmasi pembayaran (pending -> selesai) atau membatalkan transaksi (pending/selesai -> batal).
  rou.patch('/transactions/:id', async (req, res) => {
    const nex = req.body.status
    if (nex !== 'selesai' && nex !== 'batal') return fail(res, 400, "Status harus 'selesai' atau 'batal'.")
    const [row] = await qry(
      `SELECT t.transaction_id, t.status, t.validated_at, to_char(st.show_date, 'YYYY-MM-DD') AS date, st.show_time AS time
       FROM transactions t JOIN showtimes st ON st.showtime_id = t.showtime_id WHERE t.booking_code = $1`,
      [req.params.id],
    )
    if (!row) return fail(res, 404, 'Transaksi tidak ditemukan.')
    if (row.status === 'batal') return fail(res, 409, 'Transaksi sudah dibatalkan dan tidak bisa diubah lagi.')
    if (row.status === 'selesai' && nex === 'selesai') return fail(res, 409, 'Transaksi sudah selesai.')
    if (row.validated_at) return fail(res, 409, 'Tiket sudah digunakan untuk masuk, jadi statusnya tidak bisa diubah.')
    if (sta(row.date, row.time)) return fail(res, 409, 'Jadwal tiket ini sudah mulai atau lewat, statusnya tidak bisa diubah.')
    await qry(
      "UPDATE transactions SET status = $1::text, paid_at = CASE WHEN $1::text = 'selesai' THEN NOW() ELSE paid_at END WHERE transaction_id = $2",
      [nex, row.transaction_id],
    )
    const [out] = await qry(`${SEL} WHERE t.transaction_id = $1${GRP}`, [row.transaction_id])
    res.json({ transaction: fix(out) })
  })

  return rou
}
