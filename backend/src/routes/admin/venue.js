import { Router } from 'express'
import { qry, tra } from '../../db.js'
import { fail, HttpError } from '../../utils/http.js'
import { cmp, layoutOf, seatCodes } from '../../utils/layout.js'
import { key } from '../../utils/schedule.js'
import { int, str } from '../../utils/validate.js'

const LIST = `
SELECT c.cinema_id AS id, c.name, c.city, c.address,
  COALESCE(json_agg(json_build_object(
    'id', s.studio_id, 'name', s.name, 'rows', s.row_count, 'perRow', s.seats_per_row, 'aisleAfter', s.aisle_after,
    'capacity', (SELECT COUNT(*) FROM studio_seats q WHERE q.studio_id = s.studio_id AND q.is_active),
    'seats', (SELECT COUNT(*) FROM studio_seats q WHERE q.studio_id = s.studio_id)
  ) ORDER BY s.studio_id) FILTER (WHERE s.studio_id IS NOT NULL), '[]'::json) AS studios
FROM cinemas c LEFT JOIN studios s ON s.cinema_id = c.cinema_id`

const cin = (raw) => ({
  name: str(raw.name, 'Nama bioskop', 2, 100),
  city: str(raw.city, 'Kota', 2, 60),
  address: str(raw.address, 'Alamat', 2, 200),
})

const stu = (raw) => {
  const per = int(raw.perRow, 'Kursi per baris', 1, 30)
  const aisle = int(raw.aisleAfter ?? 0, 'Lorong setelah kursi ke', 0, 30)
  if (aisle >= per) throw new HttpError(400, 'Lorong harus berada sebelum kursi terakhir (atau 0 jika tanpa lorong).')
  return { name: str(raw.name, 'Nama studio', 1, 60), rows: int(raw.rows, 'Jumlah baris', 1, 20), per, aisle }
}

// Kursi yang masih dipakai tiket aktif pada jadwal hari ini dan seterusnya.
const booked = async (studioId, codes, cli) =>
  codes.length
    ? (
        await qry(
          `SELECT DISTINCT ts.seat_code FROM transaction_seats ts
           JOIN transactions t ON t.transaction_id = ts.transaction_id AND t.status <> 'batal'
           JOIN showtimes st ON st.showtime_id = t.showtime_id
           WHERE st.studio_id = $1 AND ts.seat_code = ANY($2::text[]) AND st.show_date >= $3::date`,
          [studioId, codes, key()],
          cli,
        )
      )
        .map((term) => term.seat_code)
        .sort(cmp)
    : []

const detail = async (studioId) => {
  const [stu] = await qry(
    'SELECT s.*, c.name AS cinema FROM studios s JOIN cinemas c ON c.cinema_id = s.cinema_id WHERE s.studio_id = $1',
    [studioId],
  )
  if (!stu) return null
  const seats = await qry('SELECT seat_code, is_active FROM studio_seats WHERE studio_id = $1', [studioId])
  const inactive = seats.filter((term) => !term.is_active).map((term) => term.seat_code)
  return {
    id: stu.studio_id,
    name: stu.name,
    cinema: stu.cinema,
    ...layoutOf(stu, inactive),
    capacity: seats.length - inactive.length,
  }
}

export default () => {
  const rou = Router()

  // ---------- Bioskop ----------
  rou.get('/cinemas', async (req, res) => res.json({ cinemas: await qry(`${LIST} GROUP BY c.cinema_id ORDER BY c.name`) }))

  rou.post('/cinemas', async (req, res) => {
    const dat = cin(req.body)
    const [row] = await qry('INSERT INTO cinemas (name, city, address) VALUES ($1, $2, $3) RETURNING cinema_id', [dat.name, dat.city, dat.address])
    const [out] = await qry(`${LIST} WHERE c.cinema_id = $1 GROUP BY c.cinema_id`, [row.cinema_id])
    res.status(201).json({ cinema: out })
  })

  rou.put('/cinemas/:id', async (req, res) => {
    const dat = cin(req.body)
    const [row] = await qry('UPDATE cinemas SET name = $2, city = $3, address = $4 WHERE cinema_id = $1 RETURNING cinema_id', [req.params.id, dat.name, dat.city, dat.address])
    if (!row) return fail(res, 404, 'Bioskop tidak ditemukan.')
    const [out] = await qry(`${LIST} WHERE c.cinema_id = $1 GROUP BY c.cinema_id`, [row.cinema_id])
    res.json({ cinema: out })
  })

  rou.delete('/cinemas/:id', async (req, res) => {
    const [use] = await qry(
      'SELECT 1 FROM showtimes st JOIN studios s ON s.studio_id = st.studio_id WHERE s.cinema_id = $1 LIMIT 1',
      [req.params.id],
    )
    if (use) return fail(res, 409, 'Bioskop ini masih punya jadwal tayang. Hapus atau pindahkan jadwalnya dulu.')
    const [row] = await qry('DELETE FROM cinemas WHERE cinema_id = $1 RETURNING cinema_id', [req.params.id])
    if (!row) return fail(res, 404, 'Bioskop tidak ditemukan.')
    res.json({ ok: true, message: 'Bioskop dihapus.' })
  })

  // ---------- Studio ----------
  rou.post('/cinemas/:id/studios', async (req, res) => {
    const dat = stu(req.body)
    const [cin] = await qry('SELECT 1 FROM cinemas WHERE cinema_id = $1', [req.params.id])
    if (!cin) return fail(res, 404, 'Bioskop tidak ditemukan.')
    const [dup] = await qry('SELECT 1 FROM studios WHERE cinema_id = $1 AND lower(name) = lower($2)', [req.params.id, dat.name])
    if (dup) return fail(res, 409, 'Nama studio sudah dipakai di bioskop ini.')
    const id = await tra(async (cli) => {
      const [row] = await qry(
        'INSERT INTO studios (cinema_id, name, row_count, seats_per_row, aisle_after) VALUES ($1, $2, $3, $4, $5) RETURNING studio_id',
        [req.params.id, dat.name, dat.rows, dat.per, dat.aisle],
        cli,
      )
      await qry('INSERT INTO studio_seats (studio_id, seat_code) SELECT $1, unnest($2::text[])', [row.studio_id, seatCodes(dat.rows, dat.per)], cli)
      return row.studio_id
    })
    res.status(201).json({ studio: await detail(id) })
  })

  rou.get('/studios/:id', async (req, res) => {
    const out = await detail(req.params.id)
    if (!out) return fail(res, 404, 'Studio tidak ditemukan.')
    res.json({ studio: out })
  })

  // Ubah nama / ukuran denah. Kursi baru dibuat aktif, kursi yang hilang dari denah dihapus.
  rou.put('/studios/:id', async (req, res) => {
    const dat = stu(req.body)
    await tra(async (cli) => {
      const [old] = await qry('SELECT * FROM studios WHERE studio_id = $1 FOR UPDATE', [req.params.id], cli)
      if (!old) throw new HttpError(404, 'Studio tidak ditemukan.')
      const [dup] = await qry('SELECT 1 FROM studios WHERE cinema_id = $1 AND lower(name) = lower($2) AND studio_id <> $3', [old.cinema_id, dat.name, old.studio_id], cli)
      if (dup) throw new HttpError(409, 'Nama studio sudah dipakai di bioskop ini.')

      const want = new Set(seatCodes(dat.rows, dat.per))
      const have = (await qry('SELECT seat_code FROM studio_seats WHERE studio_id = $1', [old.studio_id], cli)).map((term) => term.seat_code)
      const gone = have.filter((term) => !want.has(term))
      const used = await booked(old.studio_id, gone, cli)
      if (used.length) throw new HttpError(409, `Kursi ${used.join(', ')} masih punya tiket aktif, jadi tidak bisa dihapus dari denah.`, { taken: used })

      await qry('UPDATE studios SET name = $2, row_count = $3, seats_per_row = $4, aisle_after = $5 WHERE studio_id = $1', [old.studio_id, dat.name, dat.rows, dat.per, dat.aisle], cli)
      if (gone.length) await qry('DELETE FROM studio_seats WHERE studio_id = $1 AND seat_code = ANY($2::text[])', [old.studio_id, gone], cli)
      const add = [...want].filter((term) => !have.includes(term))
      if (add.length) await qry('INSERT INTO studio_seats (studio_id, seat_code) SELECT $1, unnest($2::text[])', [old.studio_id, add], cli)
    })
    res.json({ studio: await detail(req.params.id) })
  })

  rou.delete('/studios/:id', async (req, res) => {
    const [use] = await qry('SELECT 1 FROM showtimes WHERE studio_id = $1 LIMIT 1', [req.params.id])
    if (use) return fail(res, 409, 'Studio ini masih punya jadwal tayang. Hapus atau pindahkan jadwalnya dulu.')
    const [row] = await qry('DELETE FROM studios WHERE studio_id = $1 RETURNING studio_id', [req.params.id])
    if (!row) return fail(res, 404, 'Studio tidak ditemukan.')
    res.json({ ok: true, message: 'Studio dihapus.' })
  })

  // ---------- Kursi (aktif / rusak) ----------
  rou.put('/studios/:id/seats', async (req, res) => {
    const inactive = [...new Set(Array.isArray(req.body.inactive) ? req.body.inactive.map(String) : [])]
    await tra(async (cli) => {
      const [stu] = await qry('SELECT 1 FROM studios WHERE studio_id = $1 FOR UPDATE', [req.params.id], cli)
      if (!stu) throw new HttpError(404, 'Studio tidak ditemukan.')
      const have = new Set((await qry('SELECT seat_code FROM studio_seats WHERE studio_id = $1', [req.params.id], cli)).map((term) => term.seat_code))
      if (!inactive.every((term) => have.has(term))) throw new HttpError(400, 'Ada kursi yang tidak ada di denah studio.')
      const used = await booked(req.params.id, inactive, cli)
      if (used.length) throw new HttpError(409, `Kursi ${used.join(', ')} masih punya tiket aktif, jadi belum bisa dinonaktifkan.`, { taken: used })
      await qry('UPDATE studio_seats SET is_active = NOT (seat_code = ANY($2::text[])) WHERE studio_id = $1', [req.params.id, inactive], cli)
    })
    res.json({ studio: await detail(req.params.id) })
  })

  return rou
}
