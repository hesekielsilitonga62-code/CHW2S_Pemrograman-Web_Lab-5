import { Router } from 'express'
import { qry } from '../db.js'
import { fail } from '../utils/http.js'
import { key, sta } from '../utils/schedule.js'

const SEL = `
SELECT movie_slug AS id, title, release_year AS year, duration_minutes AS "durationMinutes", genre_detail AS genre,
  rating, status, producer, director, author, cast_list AS "cast", synopsis, trailer_url AS trailer,
  CASE WHEN poster_path ~ '^(https?:|data:)' THEN poster_path END AS poster
FROM movies WHERE status <> 'ended' ORDER BY movie_id`

// Jadwal tayang yang dibuat admin: hari ini dan seterusnya (14 hari), yang belum mulai.
const SHO = `
SELECT to_char(st.show_date, 'YYYY-MM-DD') AS date, st.show_time AS time, st.ticket_price AS price,
  s.name AS studio, c.name AS cinema
FROM showtimes st
JOIN movies m ON m.movie_id = st.movie_id
JOIN studios s ON s.studio_id = st.studio_id
JOIN cinemas c ON c.cinema_id = s.cinema_id
WHERE m.movie_slug = $1 AND m.status = 'now_showing' AND st.show_date >= $2::date AND st.show_date < $2::date + 14
ORDER BY st.show_date, st.show_time`

export default () => {
  const rou = Router()

  rou.get('/', async (req, res) => res.json({ movies: await qry(SEL) }))

  rou.get('/:id/showtimes', async (req, res) => {
    const [mov] = await qry("SELECT 1 FROM movies WHERE movie_slug = $1 AND status <> 'ended'", [req.params.id])
    if (!mov) return fail(res, 404, 'Film tidak ditemukan.')
    const now = new Date()
    const rows = (await qry(SHO, [req.params.id, key(now)])).filter((row) => !sta(row.date, row.time, now))
    res.json({ showtimes: rows })
  })

  return rou
}
