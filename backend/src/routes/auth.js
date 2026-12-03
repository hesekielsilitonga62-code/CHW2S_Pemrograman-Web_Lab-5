import crypto from 'node:crypto';
import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

const sha256 = (text) => crypto.createHash('sha256').update(text).digest('hex');

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email dan password wajib diisi' });
    }

    const { rows } = await pool.query(
      'SELECT user_id, full_name, email, password_hash, role, membership_tier FROM users WHERE email = $1',
      [email.trim().toLowerCase()]
    );
    const user = rows[0];
    if (!user) return res.status(401).json({ error: 'Email atau password salah' });

    const incoming = Buffer.from(sha256(password), 'utf8');
    const stored = Buffer.from(user.password_hash, 'utf8');
    if (incoming.length !== stored.length || !crypto.timingSafeEqual(incoming, stored)) {
      return res.status(401).json({ error: 'Email atau password salah' });
    }

    const safeUser = {
      user_id: user.user_id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      membership_tier: user.membership_tier,
    };
    res.json({ token: signToken(safeUser), user: safeUser });
  } catch (err) {
    next(err);
  }
});

router.post('/register', async (req, res, next) => {
  try {
    const { full_name, email, password } = req.body;
    if (!full_name || !email || !password) {
      return res.status(400).json({ error: 'Nama, email, dan password wajib diisi' });
    }

    const { rows } = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, membership_tier)
       VALUES ($1, $2, $3, 'customer', 'Regular')
       RETURNING user_id, full_name, email, role, membership_tier`,
      [full_name.trim(), email.trim().toLowerCase(), sha256(password)]
    );
    const user = rows[0];
    res.status(201).json({ token: signToken(user), user });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email sudah terdaftar' });
    }
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT user_id, full_name, email, role, membership_tier, created_at FROM users WHERE user_id = $1',
      [req.user.user_id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'User tidak ditemukan' });
    res.json({ user: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
