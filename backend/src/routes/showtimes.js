import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.get('/:id/seats', async (req, res, next) => {
  try {
    const showtimeId = Number(req.params.id);
    if (!Number.isInteger(showtimeId)) {
      return res.status(400).json({ error: 'ID jadwal tidak valid' });
    }

    const { rows: showtimeRows } = await pool.query(
      `SELECT sh.showtime_id, TO_CHAR(sh.show_date, 'YYYY-MM-DD') AS show_date,
              sh.show_time, sh.ticket_price,
              m.movie_id, m.movie_slug, m.title, m.poster_path, m.rating,
              st.studio_name, st.venue_name, st.studio_type, st.capacity
       FROM showtimes sh
       JOIN movies m ON m.movie_id = sh.movie_id
       JOIN studios st ON st.studio_id = sh.studio_id
       WHERE sh.showtime_id = $1`,
      [showtimeId]
    );
    const showtime = showtimeRows[0];
    if (!showtime) return res.status(404).json({ error: 'Jadwal tidak ditemukan' });

    const { rows: seatRows } = await pool.query(
      `SELECT ts.seat_code
       FROM transaction_seats ts
       JOIN transactions t ON t.transaction_id = ts.transaction_id
       WHERE ts.showtime_id = $1 AND t.status IN ('success', 'pending')`,
      [showtimeId]
    );

    res.json({
      showtime,
      occupiedSeats: seatRows.map((r) => r.seat_code),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
