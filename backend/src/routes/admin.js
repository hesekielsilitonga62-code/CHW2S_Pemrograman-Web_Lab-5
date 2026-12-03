import { Router } from 'express';
import { pool } from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/dashboard', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const [overviewDec, statusSummary, monthlyTrend, classSummary, paymentSummary, topMovies, topUsers, pendingAlerts] =
      await Promise.all([
        pool.query(`
          SELECT
              COUNT(*) FILTER (WHERE status = 'success') AS transaksi_sukses,
              COALESCE(SUM(ticket_qty) FILTER (WHERE status = 'success'), 0) AS tiket_terjual,
              COALESCE(SUM(total_amount) FILTER (WHERE status = 'success'), 0) AS total_omzet_kotor,
              COALESCE(ROUND(AVG(total_amount) FILTER (WHERE status = 'success'))::INTEGER, 0) AS rata_rata_transaksi
          FROM transactions
          WHERE DATE_TRUNC('month', created_at) = DATE '2026-12-01'
        `),
        pool.query(`
          SELECT status, COUNT(*) AS jumlah_transaksi, SUM(total_amount) AS total_nominal
          FROM transactions
          GROUP BY status
          ORDER BY jumlah_transaksi DESC
        `),
        pool.query(`
          SELECT TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM') AS bulan,
                 COUNT(*) AS transaksi_sukses,
                 SUM(ticket_qty) AS total_tiket,
                 SUM(total_amount) AS total_omzet
          FROM transactions
          WHERE status = 'success'
          GROUP BY DATE_TRUNC('month', created_at)
          ORDER BY bulan ASC
        `),
        pool.query(`
          SELECT ticket_class AS kelas_tiket,
                 COUNT(*) AS transaksi_sukses,
                 SUM(ticket_qty) AS total_tiket,
                 SUM(total_amount) AS total_omzet
          FROM transactions
          WHERE status = 'success'
          GROUP BY ticket_class
          ORDER BY total_omzet DESC
        `),
        pool.query(`
          SELECT payment_method AS metode_pembayaran,
                 COUNT(*) AS total_percobaan,
                 COUNT(*) FILTER (WHERE status = 'success') AS transaksi_sukses,
                 COALESCE(SUM(total_amount) FILTER (WHERE status = 'success'), 0) AS total_omzet
          FROM transactions
          GROUP BY payment_method
          ORDER BY total_omzet DESC
        `),
        pool.query(`
          SELECT m.title AS judul_film, m.genre_category AS genre,
                 COALESCE(SUM(t.ticket_qty), 0) AS tiket_terjual,
                 COALESCE(SUM(t.total_amount), 0) AS total_omzet
          FROM movies m
          LEFT JOIN showtimes sh ON sh.movie_id = m.movie_id
          LEFT JOIN transactions t ON t.showtime_id = sh.showtime_id AND t.status = 'success'
          WHERE m.status = 'now_showing'
          GROUP BY m.movie_id, m.title, m.genre_category
          ORDER BY total_omzet DESC
        `),
        pool.query(`
          SELECT u.full_name AS nama_pelanggan, u.membership_tier,
                 COUNT(t.transaction_id) AS jumlah_transaksi,
                 SUM(t.total_amount) AS total_belanja
          FROM users u
          JOIN transactions t ON t.user_id = u.user_id
          WHERE t.status = 'success' AND u.role = 'customer'
          GROUP BY u.user_id, u.full_name, u.membership_tier
          ORDER BY total_belanja DESC
          LIMIT 5
        `),
        pool.query(`
          WITH snapshot AS (SELECT MAX(created_at) AS ref_time FROM transactions)
          SELECT t.booking_code, u.full_name AS pelanggan, m.title AS film,
                 TO_CHAR(sh.show_date, 'YYYY-MM-DD') AS tanggal_tayang, sh.show_time AS jam_tayang,
                 t.ticket_qty AS kursi_tertahan, t.total_amount AS nominal_tertahan
          FROM transactions t
          CROSS JOIN snapshot s
          JOIN users u ON u.user_id = t.user_id
          JOIN showtimes sh ON sh.showtime_id = t.showtime_id
          JOIN movies m ON m.movie_id = sh.movie_id
          WHERE t.status = 'pending' AND (s.ref_time - t.created_at) > INTERVAL '2 hours'
          ORDER BY sh.show_date ASC
        `),
      ]);

    res.json({
      overviewDec: overviewDec.rows[0],
      statusSummary: statusSummary.rows,
      monthlyTrend: monthlyTrend.rows,
      classSummary: classSummary.rows,
      paymentSummary: paymentSummary.rows,
      topMovies: topMovies.rows,
      topUsers: topUsers.rows,
      pendingAlerts: pendingAlerts.rows,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
