import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim().toLowerCase();
    const { rows } = await pool.query(
      `SELECT movie_id, movie_slug, title, release_year, duration_minutes,
              genre_category, genre_detail, rating, poster_path, status
       FROM movies
       WHERE ($1 = '' OR LOWER(title) LIKE '%' || $1 || '%' OR LOWER(genre_detail) LIKE '%' || $1 || '%')
       ORDER BY movie_id ASC`,
      [q]
    );
    res.json({ movies: rows });
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const { rows: movieRows } = await pool.query(
      'SELECT * FROM movies WHERE movie_slug = $1',
      [req.params.slug]
    );
    const movie = movieRows[0];
    if (!movie) return res.status(404).json({ error: 'Film tidak ditemukan' });

    const { rows: showtimes } = await pool.query(
      `SELECT sh.showtime_id, TO_CHAR(sh.show_date, 'YYYY-MM-DD') AS show_date,
              sh.show_time, sh.ticket_price,
              st.studio_id, st.studio_name, st.venue_name, st.studio_type, st.capacity
       FROM showtimes sh
       JOIN studios st ON st.studio_id = sh.studio_id
       WHERE sh.movie_id = $1
       ORDER BY sh.show_date ASC, sh.show_time ASC`,
      [movie.movie_id]
    );

    res.json({ movie, showtimes });
  } catch (err) {
    next(err);
  }
});

export default router;
