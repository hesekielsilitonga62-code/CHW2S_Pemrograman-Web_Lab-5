import { Router } from 'express'
import { qry, tra } from '../../db.js'
import { fail, HttpError } from '../../utils/http.js'
import { int, poster, str, url } from '../../utils/validate.js'

const STATUS = ['now_showing', 'upcoming', 'ended']

const LIST = `
SELECT m.movie_slug AS id, m.title, m.release_year AS year, m.duration_minutes AS "durationMinutes",
  m.genre_detail AS genre, ARRAY(SELECT genre_id FROM movie_genres WHERE movie_id = m.movie_id ORDER BY genre_id) AS genres,
  m.rating, m.status, m.producer, m.director, m.author, m.cast_list AS "cast", m.synopsis,
  m.trailer_url AS trailer, CASE WHEN m.poster_path ~ '^(https?:|data:)' THEN m.poster_path END AS poster
FROM movies m`

// Simpan genre film + sinkronkan kolom genre_category / genre_detail supaya halaman publik tetap benar.
const refresh = (ids, cli) =>
  qry(
    `UPDATE movies m SET genre_category = x.main_genre, genre_detail = x.names
     FROM (
       SELECT mg.movie_id, string_agg(g.name, ', ' ORDER BY g.name) AS names, (array_agg(g.name ORDER BY g.name))[1] AS main_genre
       FROM movie_genres mg JOIN genres g ON g.genre_id = mg.genre_id GROUP BY mg.movie_id
     ) x
     WHERE x.movie_id = m.movie_id AND ($1::int[] IS NULL OR m.movie_id = ANY($1::int[]))`,
    [ids],
    cli,
  )

const setGenres = async (cli, movieId, raw) => {
  const ids = [...new Set((Array.isArray(raw) ? raw : []).map(Number))]
  if (ids.length < 1) throw new HttpError(400, 'Pilih minimal 1 genre.')
  if (ids.length > 4) throw new HttpError(400, 'Maksimal 4 genre per film.')
  const found = await qry('SELECT genre_id FROM genres WHERE genre_id = ANY($1::int[])', [ids], cli)
  if (found.length !== ids.length) throw new HttpError(400, 'Ada genre yang tidak ditemukan.')
  await qry('DELETE FROM movie_genres WHERE movie_id = $1', [movieId], cli)
  await qry('INSERT INTO movie_genres (movie_id, genre_id) SELECT $1, unnest($2::int[])', [movieId, ids], cli)
  await refresh([movieId], cli)
}

const body = (raw) => {
  const rating = Number(raw.rating)
  if (raw.rating === '' || raw.rating == null || !Number.isFinite(rating) || rating < 0 || rating > 5) {
    throw new HttpError(400, 'Rating harus angka 0 sampai 5.')
  }
  if (!STATUS.includes(raw.status)) throw new HttpError(400, 'Status film tidak valid.')
  return {
    title: str(raw.title, 'Judul', 1, 150),
    year: int(raw.year, 'Tahun rilis', 1900, 2100),
    duration: int(raw.durationMinutes, 'Durasi (menit)', 1, 600),
    rating: Math.round(rating * 10) / 10,
    producer: str(raw.producer, 'Produser', 0, 200) || '-',
    director: str(raw.director, 'Direktur', 0, 150) || '-',
    author: str(raw.author, 'Author', 0, 200) || '-',
    cast: str(raw.cast, 'Pemeran', 0, 1000) || '-',
    synopsis: str(raw.synopsis, 'Sinopsis', 0, 3000) || '-',
    poster: poster(raw.poster),
    status: raw.status,
    trailer: url(raw.trailer, 'Trailer') || null,
  }
}

const slugOf = async (title, cli) => {
  const base = title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40) || 'film'
  let slug = base
  for (let n = 2; (await qry('SELECT 1 FROM movies WHERE movie_slug = $1', [slug], cli)).length; n++) slug = `${base}${n}`
  return slug
}

export default () => {
  const rou = Router()

  // ---------- Film ----------
  rou.get('/movies', async (req, res) => res.json({ movies: await qry(`${LIST} ORDER BY m.movie_id`) }))

  rou.post('/movies', async (req, res) => {
    const dat = body(req.body)
    const slug = await tra(async (cli) => {
      const slu = await slugOf(dat.title, cli)
      const [row] = await qry(
        `INSERT INTO movies (movie_slug, title, release_year, duration_minutes, genre_category, genre_detail, rating, producer,
           director, author, cast_list, synopsis, poster_path, status, trailer_url)
         VALUES ($1, $2, $3, $4, '-', '-', $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING movie_id`,
        [slu, dat.title, dat.year, dat.duration, dat.rating, dat.producer, dat.director, dat.author, dat.cast, dat.synopsis, dat.poster, dat.status, dat.trailer],
        cli,
      )
      await setGenres(cli, row.movie_id, req.body.genres)
      return slu
    })
    const [row] = await qry(`${LIST} WHERE m.movie_slug = $1`, [slug])
    res.status(201).json({ movie: row })
  })

  rou.put('/movies/:id', async (req, res) => {
    const dat = body(req.body)
    await tra(async (cli) => {
      const [row] = await qry(
        `UPDATE movies SET title = $2, release_year = $3, duration_minutes = $4, rating = $5, producer = $6, director = $7,
           author = $8, cast_list = $9, synopsis = $10, poster_path = $11, status = $12, trailer_url = $13
         WHERE movie_slug = $1 RETURNING movie_id`,
        [req.params.id, dat.title, dat.year, dat.duration, dat.rating, dat.producer, dat.director, dat.author, dat.cast, dat.synopsis, dat.poster, dat.status, dat.trailer],
        cli,
      )
      if (!row) throw new HttpError(404, 'Film tidak ditemukan.')
      await setGenres(cli, row.movie_id, req.body.genres)
    })
    const [row] = await qry(`${LIST} WHERE m.movie_slug = $1`, [req.params.id])
    res.json({ movie: row })
  })

  rou.delete('/movies/:id', async (req, res) => {
    const [mov] = await qry('SELECT movie_id FROM movies WHERE movie_slug = $1', [req.params.id])
    if (!mov) return fail(res, 404, 'Film tidak ditemukan.')
    const [use] = await qry(
      'SELECT 1 FROM transactions t JOIN showtimes s ON s.showtime_id = t.showtime_id WHERE s.movie_id = $1 LIMIT 1',
      [mov.movie_id],
    )
    if (use) return fail(res, 409, "Film ini sudah punya transaksi, jadi tidak bisa dihapus. Ubah statusnya menjadi 'Berakhir' agar tidak tampil di website.")
    await qry('DELETE FROM movies WHERE movie_id = $1', [mov.movie_id])
    res.json({ ok: true, message: 'Film dihapus.' })
  })

  // ---------- Genre ----------
  rou.get('/genres', async (req, res) =>
    res.json({
      genres: await qry(
        `SELECT g.genre_id AS id, g.name, COUNT(mg.movie_id)::int AS movies
         FROM genres g LEFT JOIN movie_genres mg ON mg.genre_id = g.genre_id GROUP BY g.genre_id ORDER BY g.name`,
      ),
    }),
  )

  rou.post('/genres', async (req, res) => {
    const nam = str(req.body.name, 'Nama genre', 2, 40)
    const [dup] = await qry('SELECT 1 FROM genres WHERE lower(name) = lower($1)', [nam])
    if (dup) return fail(res, 409, 'Genre sudah ada.')
    const [row] = await qry('INSERT INTO genres (name) VALUES ($1) RETURNING genre_id AS id, name, 0 AS movies', [nam])
    res.status(201).json({ genre: row })
  })

  rou.put('/genres/:id', async (req, res) => {
    const nam = str(req.body.name, 'Nama genre', 2, 40)
    const [dup] = await qry('SELECT 1 FROM genres WHERE lower(name) = lower($1) AND genre_id <> $2', [nam, req.params.id])
    if (dup) return fail(res, 409, 'Genre sudah ada.')
    const row = await tra(async (cli) => {
      const [out] = await qry('UPDATE genres SET name = $1 WHERE genre_id = $2 RETURNING genre_id AS id, name', [nam, req.params.id], cli)
      if (!out) throw new HttpError(404, 'Genre tidak ditemukan.')
      const mov = await qry('SELECT movie_id FROM movie_genres WHERE genre_id = $1', [out.id], cli)
      if (mov.length) await refresh(mov.map((term) => term.movie_id), cli)
      return out
    })
    res.json({ genre: row })
  })

  rou.delete('/genres/:id', async (req, res) => {
    const [row] = await qry(
      'SELECT g.genre_id, COUNT(mg.movie_id)::int AS movies FROM genres g LEFT JOIN movie_genres mg ON mg.genre_id = g.genre_id WHERE g.genre_id = $1 GROUP BY g.genre_id',
      [req.params.id],
    )
    if (!row) return fail(res, 404, 'Genre tidak ditemukan.')
    if (row.movies > 0) return fail(res, 409, `Genre ini masih dipakai ${row.movies} film. Lepas dulu dari film tersebut.`)
    await qry('DELETE FROM genres WHERE genre_id = $1', [row.genre_id])
    res.json({ ok: true, message: 'Genre dihapus.' })
  })

  return rou
}
