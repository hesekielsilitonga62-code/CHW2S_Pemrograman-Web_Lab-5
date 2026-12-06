import { Router } from 'express'
import { qry } from '../db.js'
import { adm, need } from '../middleware/need.js'
import { key } from '../utils/schedule.js'
import film from './admin/film.js'
import jadwal from './admin/jadwal.js'
import transaksi from './admin/transaksi.js'
import validasi from './admin/validasi.js'
import venue from './admin/venue.js'

export default () => {
  const rou = Router()
  rou.use(need, adm)

  rou.get('/summary', async (req, res) => {
    const [row] = await qry(
      `SELECT
         (SELECT COUNT(*)::int FROM movies WHERE status = 'now_showing') AS "nowShowing",
         (SELECT COUNT(*)::int FROM movies WHERE status = 'upcoming') AS upcoming,
         (SELECT COUNT(*)::int FROM genres) AS genres,
         (SELECT COUNT(*)::int FROM cinemas) AS cinemas,
         (SELECT COUNT(*)::int FROM studios) AS studios,
         (SELECT COUNT(*)::int FROM showtimes WHERE show_date >= $1::date) AS showtimes,
         (SELECT COUNT(*)::int FROM transactions WHERE status = 'pending') AS pending,
         (SELECT COUNT(*)::int FROM transactions WHERE status = 'selesai') AS paid`,
      [key()],
    )
    res.json({ summary: row })
  })

  rou.use(film(), venue(), jadwal(), transaksi(), validasi())
  return rou
}
