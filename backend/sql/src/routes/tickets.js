import { Router } from 'express'
import { cap, fee, met, pri, sea, tim } from '../constants.js'
import { qry, tra } from '../db.js'
import { need } from '../middleware/need.js'
import { fail, HttpError } from '../utils/http.js'
import { par, sta, val } from '../utils/schedule.js'

const cmp = (a, b) => (a[0] === b[0] ? Number(a.slice(1)) - Number(b.slice(1)) : a[0] < b[0] ? -1 : 1)

const sel = `
SELECT t.booking_code AS id, m.movie_slug AS "movieId", array_agg(s.seat_code) AS seats,
  to_char(st.show_date, 'YYYY-MM-DD') AS date, st.show_time AS time, t.payment_method AS method,
  t.ticket_price AS "ticketPrice", t.service_fee AS "serviceFee", t.total_amount AS total,
  t.status, t.created_at AS "createdAt"
FROM transactions t
JOIN showtimes st ON st.showtime_id = t.showtime_id
JOIN movies m ON m.movie_id = st.movie_id
JOIN transaction_seats s ON s.transaction_id = t.transaction_id
WHERE t.user_id = $1`

const grp = ' GROUP BY t.transaction_id, m.movie_slug, st.show_date, st.show_time'

const fix = (row) => ({ ...row, seats: [...row.seats].sort(cmp) })

const SHO = `
SELECT st.showtime_id, st.ticket_price FROM showtimes st
JOIN movies m ON m.movie_id = st.movie_id
WHERE m.movie_slug = $1 AND st.show_date = $2 AND st.show_time = $3`

const NEW = `
INSERT INTO showtimes (movie_id, show_date, show_time, ticket_price)
VALUES ((SELECT movie_id FROM movies WHERE movie_slug = $1), $2, $3, $4)
RETURNING showtime_id, ticket_price`

const TAK = `
SELECT s.seat_code FROM transaction_seats s
JOIN transactions t ON t.transaction_id = s.transaction_id
WHERE s.showtime_id = $1 AND t.status <> 'batal'`

const INS = `
INSERT INTO transactions (transaction_id, booking_code, user_id, showtime_id, ticket_qty, ticket_price, service_fee,
  total_amount, payment_method, status, created_at, paid_at)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending', NOW(), NULL)`

export default () => {
  const rou = Router()

  rou.get('/taken', async (req, res) => {
    const { movieId, date, time } = req.query
    if (typeof movieId !== 'string' || !tim.includes(time) || !par(date)) {
      return fail(res, 400, 'movieId, date (YYYY-MM-DD), dan time wajib valid.')
    }
    const [sho] = await qry(SHO, [movieId, date, time])
    const rows = sho ? await qry(TAK, [sho.showtime_id]) : []
    res.json({ seats: rows.map((term) => term.seat_code).sort(cmp) })
  })

  rou.use(need)

  rou.get('/', async (req, res) => {
    const rows = await qry(`${sel}${grp} ORDER BY t.created_at DESC, t.transaction_id DESC`, [req.user.user_id])
    res.json({ tickets: rows.map(fix) })
  })

  rou.get('/:id', async (req, res) => {
    const [row] = await qry(`${sel} AND t.booking_code = $2${grp}`, [req.user.user_id, req.params.id])
    if (!row) return fail(res, 404, 'Tiket tidak ditemukan.')
    res.json({ ticket: fix(row) })
  })

  rou.post('/', async (req, res) => {
    const { movieId, date, time, method } = req.body
    const seats = Array.isArray(req.body.seats) ? [...new Set(req.body.seats)] : []
    if (typeof movieId !== 'string') return fail(res, 400, 'Film tidak ditemukan.')
    if (!met.includes(method)) return fail(res, 400, 'Metode pembayaran tidak valid.')
    if (seats.length < 1 || !seats.every((term) => sea.test(term))) return fail(res, 400, 'Kursi tidak valid.')
    if (seats.length > cap) return fail(res, 400, 'Jumlah kursi melebihi kapasitas studio.')
    if (!val(date, time)) return fail(res, 400, 'Jadwal tidak valid atau sudah lewat.')

    const cod = await tra(async (cli) => {
      const [mvi] = await qry('SELECT status FROM movies WHERE movie_slug = $1', [movieId], cli)
      if (!mvi) throw new HttpError(400, 'Film tidak ditemukan.')
      if (mvi.status !== 'now_showing') throw new HttpError(400, 'Film ini belum tayang, tiket belum bisa dipesan.')

      await qry('SELECT pg_advisory_xact_lock(hashtext($1))', [`${movieId}|${date}|${time}`], cli)
      let [sho] = await qry(SHO, [movieId, date, time], cli)
      if (!sho) [sho] = await qry(NEW, [movieId, date, time, pri], cli)

      const bus = (await qry(TAK, [sho.showtime_id], cli)).map((term) => term.seat_code)
      const con = seats.filter((term) => bus.includes(term))
      if (con.length) throw new HttpError(409, 'Kursi sudah dipesan orang lain.', { taken: con.sort(cmp) })

      const [{ nex }] = await qry("SELECT nextval(pg_get_serial_sequence('transactions', 'transaction_id')) AS nex", [], cli)
      const now = new Date()
      const cod = `TKT-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}-${String(nex).padStart(3, '0')}`
      const tot = sho.ticket_price * seats.length + fee
      await qry(INS, [nex, cod, req.user.user_id, sho.showtime_id, seats.length, sho.ticket_price, fee, tot, method], cli)
      await qry(
        'INSERT INTO transaction_seats (transaction_id, showtime_id, seat_code) SELECT $1, $2, unnest($3::text[])',
        [nex, sho.showtime_id, seats],
        cli,
      )
      return cod
    })

    const [row] = await qry(`${sel} AND t.booking_code = $2${grp}`, [req.user.user_id, cod])
    res.status(201).json({ ticket: fix(row) })
  })

  const own = async (uid, id) => {
    const [row] = await qry(
      `SELECT t.transaction_id, t.status, to_char(st.show_date, 'YYYY-MM-DD') AS date, st.show_time AS time
       FROM transactions t JOIN showtimes st ON st.showtime_id = t.showtime_id
       WHERE t.booking_code = $1 AND t.user_id = $2`,
      [id, uid],
    )
    return row
  }

  rou.patch('/:id', async (req, res) => {
    const nex = req.body.status
    if (nex !== 'selesai' && nex !== 'batal') return fail(res, 400, "Status harus 'selesai' atau 'batal'.")
    const row = await own(req.user.user_id, req.params.id)
    if (!row) return fail(res, 404, 'Tiket tidak ditemukan.')
    if (row.status !== 'pending') {
      return fail(res, 409, row.status === 'selesai' ? 'Tiket sudah selesai dan tidak bisa diubah lagi.' : 'Tiket sudah dibatalkan.')
    }
    if (sta(row.date, row.time)) return fail(res, 409, 'Jadwal tiket ini sudah mulai atau lewat, statusnya tidak bisa diubah.')
    await qry(
      'UPDATE transactions SET status = $1, paid_at = CASE WHEN $2::boolean THEN NOW() END WHERE transaction_id = $3',
      [nex, nex === 'selesai', row.transaction_id],
    )
    const [tik] = await qry(`${sel} AND t.booking_code = $2${grp}`, [req.user.user_id, req.params.id])
    res.json({ ticket: fix(tik) })
  })

  rou.delete('/:id', async (req, res) => {
    const row = await own(req.user.user_id, req.params.id)
    if (!row) return fail(res, 404, 'Tiket tidak ditemukan.')
    if (row.status !== 'batal') return fail(res, 409, 'Hanya tiket yang sudah dibatalkan yang bisa dihapus.')
    await qry('DELETE FROM transactions WHERE transaction_id = $1', [row.transaction_id])
    res.json({ ok: true, message: 'Tiket dihapus.' })
  })

  return rou
}
