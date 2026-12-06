import { qry } from '../db.js'
import { fail } from '../utils/http.js'

export const need = async (req, res, nex) => {
  const hea = req.headers.authorization || ''
  const tok = hea.startsWith('Bearer ') ? hea.slice(7) : ''
  const [usr] = tok
    ? await qry('SELECT u.* FROM sessions s JOIN users u ON u.user_id = s.user_id WHERE s.token = $1', [tok])
    : []
  if (!usr) return fail(res, 401, 'Silakan login dulu.')
  req.user = usr
  req.token = tok
  nex()
}

export const adm = (req, res, nex) =>
  req.user?.role === 'admin' ? nex() : fail(res, 403, 'Hanya admin yang boleh mengakses fitur ini.')
