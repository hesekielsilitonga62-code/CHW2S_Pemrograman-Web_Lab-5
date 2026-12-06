import { Router } from 'express'
import { fee, met } from '../constants.js'
import { qry, tra } from '../db.js'
import { need } from '../middleware/need.js'
import { fail, HttpError } from '../utils/http.js'
import { cmp, layoutOf } from '../utils/layout.js'
import { clk, par, sta, val } from '../utils/schedule.js'

const sel = `
SELECT t.booking_code AS id, m.movie_slug AS "movieId", array_agg(s.seat_code) AS seats,
  to_char(st.show_date, 'YYYY-MM-DD') AS date, st.show_time AS time, t.payment_method AS method,
  t.ticket_price AS "ticketPrice", t.service_fee AS "serviceFee", t.total_amount AS total,
  t.status, t.created_at AS "createdAt", c.name AS cinema, sd.name AS studio, t.validated_at AS "validatedAt"
FROM transactions t
JOIN showtimes st ON st.showtime_id = t.showtime_id
JOIN movies m ON m.movie_id = st.movie_id
JOIN studios sd ON sd.studio_id = st.studio_id
JOIN cinemas c ON c.cinema_id = sd.cinema_id
JOIN transaction_seats s ON s.transaction_id = t.transaction_id
WHERE t.user_id = $1`

const grp = ' GROUP BY t.transaction_id, m.movie_slug, st.show_date, st.show_time, sd.studio_id, c.cinema_id'

const fix = (row) => ({ ...row, seats: [...row.seats].sort(cmp) })

const SHO = `
SELECT st.showtime_id, st.studio_id, st.ticket_price, sd.name AS studio, c.name AS cinema,
  sd.row_count, sd.seats_per_row, sd.aisle_after
FROM showtimes st
JOIN movies m ON m.movie_id = st.movie_id
JOIN studios sd ON sd.studio_id = st.studio_id
JOIN cinemas c ON c.cinema_id = sd.cinema_id
WHERE m.movie_slug = $1 AND st.show_date = $2 AND st.show_time = $3`

const OFF = 'SELECT seat_code FROM studio_seats WHERE studio_id = $1 AND NOT is_active'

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
    if (typeof movieId !== 'string' || typeof time !== 'string' || !clk(time) || !par(date)) {
      return fail(res, 400, 'movieId, date (YYYY-MM-DD), dan time wajib valid.')
    }
    const [sho] = await qry(SHO, [movieId, date, time])
    if (!sho) return fail(res, 404, 'Jadwal tayang tidak tersedia.')
    const taken = await qry(TAK, [sho.showtime_id])
    const off = (await qry(OFF, [sho.studio_id])).map((term) => term.seat_code)
    res.json({
      seats: taken.map((term) => term.seat_code).sort(cmp),
      price: sho.ticket_price,
      cinema: sho.cinema,
      studio: sho.studio,
      layout: layoutOf(sho, off),
    })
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
    if (seats.length < 1 || seats.length > 30 || !seats.every((term) => typeof term === 'string' && term.length <= 5)) {
      return fail(res, 400, 'Kursi tidak valid.')
    }
    if (!val(date, time)) return fail(res, 400, 'Jadwal tidak valid atau sudah lewat.')

    const cod = await tra(async (cli) => {
      const [mvi] = await qry('SELECT status FROM movies WHERE movie_slug = $1', [movieId], cli)
      if (!mvi) throw new HttpError(400, 'Film tidak ditemukan.')
      if (mvi.status !== 'now_showing') throw new HttpError(400, 'Film ini belum tayang, tiket belum bisa dipesan.')

      await qry('SELECT pg_advisory_xact_lock(hashtext($1))', [`${movieId}|${date}|${time}`], cli)
      const [sho] = await qry(SHO, [movieId, date, time], cli)
      if (!sho) throw new HttpError(400, 'Jadwal tayang tidak tersedia.')

      const ok = await qry('SELECT seat_code FROM studio_seats WHERE studio_id = $1 AND is_active AND seat_code = ANY($2::text[])', [sho.studio_id, seats], cli)
      if (ok.length !== seats.length) throw new HttpError(400, 'Kursi tidak valid atau tidak tersedia di studio ini.')

      const bus = (await qry(TAK, [sho.showtime_id], cli)).map((term) => term.seat_code)
      const dup = seats.filter((term) => bus.includes(term))
      if (dup.length) throw new HttpError(409, 'Kursi sudah dipesan orang lain.', { taken: dup.sort(cmp) })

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
