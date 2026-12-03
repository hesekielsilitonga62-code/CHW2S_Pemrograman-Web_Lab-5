import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const SEAT_RE = /^[A-HJ-L](?:[1-9]|1[0-6])$/;
const VALID_METHODS = new Set(['Dana', 'Gopay', 'Ovo', 'Bank']);
const SERVICE_FEE = 4200;

router.post('/', requireAuth, async (req, res, next) => {
  const client = await pool.connect();
  try {
    const showtimeId = Number(req.body.showtime_id);
    const paymentMethod = req.body.payment_method;
    const rawSeats = Array.isArray(req.body.seats) ? req.body.seats : [];
    const seats = [...new Set(rawSeats.filter((s) => SEAT_RE.test(s)))];

    if (!Number.isInteger(showtimeId) || seats.length === 0 || seats.length > 10) {
      return res.status(400).json({ error: 'Jadwal dan 1-10 kursi valid wajib dipilih' });
    }
    if (!VALID_METHODS.has(paymentMethod)) {
      return res.status(400).json({ error: 'Metode pembayaran tidak valid' });
    }

    await client.query('BEGIN');

    const { rows: stRows } = await client.query(
      `SELECT sh.showtime_id, sh.ticket_price, st.studio_type
       FROM showtimes sh
       JOIN studios st ON st.studio_id = sh.studio_id
       WHERE sh.showtime_id = $1
       FOR UPDATE OF sh`,
      [showtimeId]
    );
    const showtime = stRows[0];
    if (!showtime) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Jadwal tayang tidak ditemukan' });
    }

    const { rows: conflictRows } = await client.query(
      `SELECT ts.seat_code
       FROM transaction_seats ts
       JOIN transactions t ON t.transaction_id = ts.transaction_id
       WHERE ts.showtime_id = $1
         AND ts.seat_code = ANY($2::varchar[])
         AND t.status IN ('success', 'pending')`,
      [showtimeId, seats]
    );
    if (conflictRows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        error: `Kursi sudah terisi: ${conflictRows.map((r) => r.seat_code).join(', ')}`,
      });
    }

    const qty = seats.length;
    const totalAmount = qty * showtime.ticket_price + SERVICE_FEE;
    const bookingCode = `TKT-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    const { rows: txRows } = await client.query(
      `INSERT INTO transactions (
         booking_code, user_id, showtime_id, ticket_qty, ticket_price,
         service_fee, total_amount, payment_method, ticket_class,
         status, created_at, paid_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'success', NOW(), NOW())
       RETURNING *`,
      [
        bookingCode,
        req.user.user_id,
        showtimeId,
        qty,
        showtime.ticket_price,
        SERVICE_FEE,
        totalAmount,
        paymentMethod,
        showtime.studio_type,
      ]
    );
    const transaction = txRows[0];

    for (const seat of seats) {
      await client.query(
        'INSERT INTO transaction_seats (transaction_id, showtime_id, seat_code) VALUES ($1, $2, $3)',
        [transaction.transaction_id, showtimeId, seat]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ transaction, seats });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

router.get('/my', requireAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT t.transaction_id, t.booking_code, t.ticket_qty, t.ticket_price,
              t.service_fee, t.total_amount, t.payment_method, t.ticket_class,
              t.status, t.created_at,
              TO_CHAR(sh.show_date, 'YYYY-MM-DD') AS show_date, sh.show_time,
              m.movie_slug, m.title, m.poster_path, m.rating,
              st.studio_name, st.venue_name,
              STRING_AGG(ts.seat_code, ', ' ORDER BY ts.seat_booking_id) AS seats
       FROM transactions t
       JOIN showtimes sh ON sh.showtime_id = t.showtime_id
       JOIN movies m ON m.movie_id = sh.movie_id
       JOIN studios st ON st.studio_id = sh.studio_id
       LEFT JOIN transaction_seats ts ON ts.transaction_id = t.transaction_id
       WHERE t.user_id = $1
       GROUP BY t.transaction_id, sh.show_date, sh.show_time,
                m.movie_slug, m.title, m.poster_path, m.rating,
                st.studio_name, st.venue_name
       ORDER BY t.created_at DESC`,
      [req.user.user_id]
    );
    res.json({ transactions: rows });
  } catch (err) {
    next(err);
  }
});

router.get('/:bookingCode', requireAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT t.transaction_id, t.booking_code, t.user_id, t.ticket_qty, t.ticket_price,
              t.service_fee, t.total_amount, t.payment_method, t.ticket_class,
              t.status, t.created_at,
              TO_CHAR(sh.show_date, 'YYYY-MM-DD') AS show_date, sh.show_time,
              m.movie_slug, m.title, m.poster_path, m.rating,
              st.studio_name, st.venue_name,
              STRING_AGG(ts.seat_code, ', ' ORDER BY ts.seat_booking_id) AS seats
       FROM transactions t
       JOIN showtimes sh ON sh.showtime_id = t.showtime_id
       JOIN movies m ON m.movie_id = sh.movie_id
       JOIN studios st ON st.studio_id = sh.studio_id
       LEFT JOIN transaction_seats ts ON ts.transaction_id = t.transaction_id
       WHERE t.booking_code = $1
       GROUP BY t.transaction_id, sh.show_date, sh.show_time,
                m.movie_slug, m.title, m.poster_path, m.rating,
                st.studio_name, st.venue_name`,
      [req.params.bookingCode]
    );
    const ticket = rows[0];
    if (!ticket) return res.status(404).json({ error: 'Tiket tidak ditemukan' });
    if (ticket.user_id !== req.user.user_id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Akses ditolak' });
    }
    res.json({ ticket });
  } catch (err) {
    next(err);
  }
});

export default router;
