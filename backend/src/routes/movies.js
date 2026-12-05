import { Router } from 'express'
import { qry } from '../db.js'

const SEL = `
SELECT movie_slug AS id, title, release_year AS year, duration_minutes AS "durationMinutes", genre_detail AS genre,
  rating, status, producer, director, author, cast_list AS "cast", synopsis, trailer_url AS trailer
FROM movies WHERE status <> 'ended' ORDER BY movie_id`

export default () => {
  const rou = Router()

  rou.get('/', async (req, res) => res.json({ movies: await qry(SEL) }))

  return rou
}
