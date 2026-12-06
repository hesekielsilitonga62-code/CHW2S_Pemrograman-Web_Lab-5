import { Router } from 'express'
import { gap, pri, tim } from '../../constants.js'
import { qry, tra } from '../../db.js'
import { fail, HttpError } from '../../utils/http.js'
import { at, clk, key, mins, par } from '../../utils/schedule.js'
import { int } from '../../utils/validate.js'

const SEL = `
SELECT st.showtime_id AS id, m.movie_slug AS "movieId", m.title AS "movieTitle", m.duration_minutes AS "durationMinutes",
  s.studio_id AS "studioId", s.name AS studio, c.name AS cinema,
  to_char(st.show_date, 'YYYY-MM-DD') AS date, st.show_time AS time, st.ticket_price AS price,
  (SELECT COUNT(*)::int FROM transaction_seats ts JOIN transactions t ON t.transaction_id = ts.transaction_id
     WHERE ts.showtime_id = st.showtime_id AND t.status <> 'batal') AS sold,
  (SELECT COUNT(*)::int FROM studio_seats q WHERE q.studio_id = s.studio_id AND q.is_active) AS capacity
FROM showtimes st
JOIN movies m ON m.movie_id = st.movie_id
JOIN studios s ON s.studio_id = st.studio_id
JOIN cinemas c ON c.cinema_id = s.cinema_id`

const one = async (id, cli) => (await qry(`${SEL} WHERE st.showtime_id = $1`, [id], cli))[0]

// Jadwal lain di studio + tanggal yang sama yang bentrok (termasuk jeda bersih-bersih).
const clash = async (studioId, date, clock, duration, ignore, cli) => {
  const rows = await qry(
    `SELECT st.showtime_id, st.show_time, m.title, m.duration_minutes FROM showtimes st
     JOIN movies m ON m.movie_id = st.movie_id
     WHERE st.studio_id = $1 AND st.show_date = $2::date AND st.showtime_id <> $3`,
    [studioId, date, ignore || 0],
    cli,
  )
  const sta = mins(clock)
  const end = sta + duration
  return rows.find((row) => {
    const ost = mins(row.show_time)
    return sta < ost + row.duration_minutes + gap && ost < end + gap
  })
}

const sold = async (id, cli) =>
  (
    await qry(
      "SELECT COUNT(*)::int AS n FROM transactions WHERE showtime_id = $1 AND status <> 'batal'",
      [id],
      cli,
    )
  )[0].n

const parse = async (raw, cli) => {
  const [mov] = await qry('SELECT movie_id, status, duration_minutes, title FROM movies WHERE movie_slug = $1', [String(raw.movieId || '')], cli)
  if (!mov) throw new HttpError(400, 'Film tidak ditemukan.')
  if (mov.status === 'ended') throw new HttpError(400, "Film berstatus 'Berakhir' tidak bisa dijadwalkan.")
  const [stu] = await qry('SELECT studio_id FROM studios WHERE studio_id = $1', [Number(raw.studioId) || 0], cli)
  if (!stu) throw new HttpError(400, 'Studio tidak ditemukan.')
  const date = String(raw.date || '')
  const time = String(raw.time || '')
  if (!par(date)) throw new HttpError(400, 'Tanggal tayang tidak valid.')
  if (!clk(time)) throw new HttpError(400, 'Jam tayang harus berformat HH:MM.')
  const price = int(raw.price, 'Harga tiket', 1000, 1_000_000)
  return { mov, studioId: stu.studio_id, date, time, price }
}

export default () => {
  const rou = Router()

  // Default: jadwal hari ini dan seterusnya. ?all=1 untuk semua, ?date= untuk satu tanggal, ?movieId= untuk satu film.
  rou.get('/showtimes', async (req, res) => {
    const date = par(String(req.query.date || '')) ? String(req.query.date) : null
    const rows = await qry(
      `${SEL} WHERE ($1::date IS NULL OR st.show_date = $1::date)
         AND ($2::text IS NULL OR m.movie_slug = $2)
         AND ($3::boolean OR $1::date IS NOT NULL OR st.show_date >= $4::date)
       ORDER BY st.show_date, st.show_time, s.studio_id`,
      [date, req.query.movieId ? String(req.query.movieId) : null, req.query.all === '1', key()],
    )
    res.json({ showtimes: rows })
  })

  rou.post('/showtimes', async (req, res) => {
    const id = await tra(async (cli) => {
      const dat = await parse(req.body, cli)
      if (at(dat.date, dat.time) <= new Date()) throw new HttpError(400, 'Jadwal baru harus di masa depan.')
      const bad = await clash(dat.studioId, dat.date, dat.time, dat.mov.duration_minutes, 0, cli)
      if (bad) throw new HttpError(409, `Studio sudah dipakai "${bad.title}" pukul ${bad.show_time}.`)
      const [dup] = await qry('SELECT 1 FROM showtimes WHERE movie_id = $1 AND show_date = $2::date AND show_time = $3', [dat.mov.movie_id, dat.date, dat.time], cli)
      if (dup) throw new HttpError(409, 'Film ini sudah punya jadwal di tanggal dan jam yang sama.')
      const [row] = await qry(
        'INSERT INTO showtimes (movie_id, studio_id, show_date, show_time, ticket_price) VALUES ($1, $2, $3, $4, $5) RETURNING showtime_id',
        [dat.mov.movie_id, dat.studioId, dat.date, dat.time, dat.price],
        cli,
      )
      return row.showtime_id
    })
    res.status(201).json({ showtime: await one(id) })
  })

  rou.put('/showtimes/:id', async (req, res) => {
    await tra(async (cli) => {
      const [old] = await qry(
        "SELECT st.*, to_char(st.show_date, 'YYYY-MM-DD') AS date FROM showtimes st WHERE st.showtime_id = $1 FOR UPDATE",
        [req.params.id],
        cli,
      )
      if (!old) throw new HttpError(404, 'Jadwal tidak ditemukan.')
      const dat = await parse(req.body, cli)
      const moved = old.movie_id !== dat.mov.movie_id || old.studio_id !== dat.studioId || old.date !== dat.date || old.show_time !== dat.time
      if (moved) {
        if (await sold(old.showtime_id, cli)) {
          throw new HttpError(409, 'Jadwal ini sudah punya tiket aktif. Hanya harga yang boleh diubah (berlaku untuk pembelian berikutnya).')
        }
        if (at(dat.date, dat.time) <= new Date()) throw new HttpError(400, 'Jadwal harus di masa depan.')
        const bad = await clash(dat.studioId, dat.date, dat.time, dat.mov.duration_minutes, old.showtime_id, cli)
        if (bad) throw new HttpError(409, `Studio sudah dipakai "${bad.title}" pukul ${bad.show_time}.`)
        const [dup] = await qry('SELECT 1 FROM showtimes WHERE movie_id = $1 AND show_date = $2::date AND show_time = $3 AND showtime_id <> $4', [dat.mov.movie_id, dat.date, dat.time, old.showtime_id], cli)
        if (dup) throw new HttpError(409, 'Film ini sudah punya jadwal di tanggal dan jam yang sama.')
      }
      await qry(
        'UPDATE showtimes SET movie_id = $2, studio_id = $3, show_date = $4, show_time = $5, ticket_price = $6 WHERE showtime_id = $1',
        [old.showtime_id, dat.mov.movie_id, dat.studioId, dat.date, dat.time, dat.price],
        cli,
      )
    })
    res.json({ showtime: await one(req.params.id) })
  })

  rou.delete('/showtimes/:id', async (req, res) => {
    await tra(async (cli) => {
      const [old] = await qry('SELECT showtime_id FROM showtimes WHERE showtime_id = $1 FOR UPDATE', [req.params.id], cli)
      if (!old) throw new HttpError(404, 'Jadwal tidak ditemukan.')
      const n = await sold(old.showtime_id, cli)
      if (n) throw new HttpError(409, `Jadwal ini punya ${n} transaksi aktif, jadi tidak bisa dihapus. Batalkan transaksinya dulu di menu Transaksi.`)
      await qry('DELETE FROM transactions WHERE showtime_id = $1', [old.showtime_id], cli)
      await qry('DELETE FROM showtimes WHERE showtime_id = $1', [old.showtime_id], cli)
    })
    res.json({ ok: true, message: 'Jadwal dihapus.' })
  })

  // Buat jadwal massal: tiap film (atau satu film) x tiap hari x tiap jam. Studio dipilih otomatis yang kosong.
  rou.post('/showtimes/generate', async (req, res) => {
    const days = int(req.body.days ?? 7, 'Jumlah hari', 1, 14)
    const times = Array.isArray(req.body.times) && req.body.times.length ? [...new Set(req.body.times.map(String))] : tim
    if (!times.every(clk)) return fail(res, 400, 'Semua jam harus berformat HH:MM.')
    const price = int(req.body.price ?? pri, 'Harga tiket', 1000, 1_000_000)
    const now = new Date()

    const out = await tra(async (cli) => {
      const movies = req.body.movieId
        ? await qry("SELECT movie_id, duration_minutes FROM movies WHERE movie_slug = $1 AND status <> 'ended'", [String(req.body.movieId)], cli)
        : await qry("SELECT movie_id, duration_minutes FROM movies WHERE status = 'now_showing' ORDER BY movie_id", [], cli)
      if (!movies.length) throw new HttpError(400, 'Tidak ada film yang bisa dijadwalkan.')
      const studios = await qry('SELECT studio_id FROM studios ORDER BY studio_id', [], cli)
      if (!studios.length) throw new HttpError(400, 'Belum ada studio. Tambahkan studio dulu di menu Bioskop.')

      const dates = Array.from({ length: days }, (_, i) => key(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)))
      const busy = await qry(
        `SELECT st.studio_id, st.movie_id, to_char(st.show_date, 'YYYY-MM-DD') AS date, st.show_time, m.duration_minutes
         FROM showtimes st JOIN movies m ON m.movie_id = st.movie_id WHERE st.show_date = ANY($1::date[])`,
        [dates],
        cli,
      )
      let created = 0
      let skipped = 0
      for (const mov of movies) {
        for (const date of dates) {
          for (const time of times) {
            if (at(date, time) <= now) continue
            const sta = mins(time)
            const end = sta + mov.duration_minutes
            if (busy.some((row) => row.movie_id === mov.movie_id && row.date === date && row.show_time === time)) {
              skipped++
              continue
            }
            const free = studios.find(
              (stu) =>
                !busy.some((row) => {
                  if (row.studio_id !== stu.studio_id || row.date !== date) return false
                  const ost = mins(row.show_time)
                  return sta < ost + row.duration_minutes + gap && ost < end + gap
                }),
            )
            if (!free) {
              skipped++
              continue
            }
            await qry(
              'INSERT INTO showtimes (movie_id, studio_id, show_date, show_time, ticket_price) VALUES ($1, $2, $3, $4, $5)',
              [mov.movie_id, free.studio_id, date, time, price],
              cli,
            )
            busy.push({ studio_id: free.studio_id, movie_id: mov.movie_id, date, show_time: time, duration_minutes: mov.duration_minutes })
            created++
          }
        }
      }
      return { created, skipped }
    })
    res.status(201).json({ ...out, message: `${out.created} jadwal dibuat, ${out.skipped} dilewati (sudah ada atau studio penuh).` })
  })

  return rou
}
