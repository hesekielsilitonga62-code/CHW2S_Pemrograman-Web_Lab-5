import { useState } from 'react'
import AdminShell from '../components/admin/AdminShell.jsx'
import { Card, Field, Flash, btn, inp } from '../components/admin/ui.jsx'
import useAction from '../hooks/useAction.js'
import useTitle from '../hooks/useTitle.js'
import { api } from '../services/api.js'
import { lon, par, rup } from '../utils/format.js'

export default function AdminValidasi() {
  useTitle('Validasi Tiket')
  const [cod, setCod] = useState('')
  const [res, setRes] = useState(null)
  const chk = useAction()
  const use = useAction()

  const send = (code, mark) => api('/admin/validate', { method: 'POST', body: { code, use: mark } })

  const sub = async (eve) => {
    eve.preventDefault()
    use.reset()
    const out = await chk.run(() => send(cod.trim(), false))
    if (out) setRes(out)
  }

  const mark = async () => {
    const out = await use.run(() => send(res.ticket.id, true))
    if (out) setRes(out)
  }

  const tik = res?.ticket
  const dte = tik ? par(tik.date) : null

  return (
    <AdminShell title="Validasi Tiket">
      <Card title="Periksa Kode Booking">
        <form onSubmit={sub} className="flex flex-wrap items-end gap-3" role="search">
          <Field label="Kode booking" cls="w-full max-w-[360px]">
            <input
              className={`${inp} uppercase`}
              value={cod}
              onChange={(eve) => setCod(eve.target.value)}
              placeholder="TKT-202611-001"
              maxLength={30}
              autoComplete="off"
              required
            />
          </Field>
          <button type="submit" disabled={chk.bus} className={btn}>
            {chk.bus ? 'Memeriksa...' : 'Periksa Tiket'}
          </button>
        </form>
        <Flash err={chk.err} />
      </Card>

      {res && (
        <section
          aria-live="polite"
          className={`mt-6 rounded-xl border-2 p-5 ${res.used ? 'border-green-400 bg-green-500/10' : res.valid ? 'border-green-400 bg-green-500/10' : 'border-[#e5484d] bg-[#a61b1b]/20'}`}
        >
          <h2 className={`font-josefin text-[30px] leading-tight font-bold ${res.used || res.valid ? 'text-green-300' : 'text-[#ff8a8a]'}`}>
            {res.used ? 'Tiket valid, sudah ditandai digunakan' : res.valid ? 'Tiket valid' : 'Tiket tidak valid'}
          </h2>
          <p className="mt-1 text-[19px] font-light">{res.message}</p>

          {tik && (
            <dl className="mt-4 grid max-w-[640px] grid-cols-[150px_1fr] gap-y-1 text-[18px] font-light">
              <dt className="text-white/70">Kode booking</dt>
              <dd className="font-bold">{tik.id}</dd>
              <dt className="text-white/70">Pemesan</dt>
              <dd>{tik.userName}</dd>
              <dt className="text-white/70">Film</dt>
              <dd>{tik.movieTitle}</dd>
              <dt className="text-white/70">Jadwal</dt>
              <dd>
                {dte ? lon(dte) : tik.date}, {tik.time}
              </dd>
              <dt className="text-white/70">Bioskop</dt>
              <dd>
                {tik.cinema} - {tik.studio}
              </dd>
              <dt className="text-white/70">Kursi</dt>
              <dd>{tik.seats.join(', ')}</dd>
              <dt className="text-white/70">Pembayaran</dt>
              <dd>
                {rup(tik.total)} ({tik.method})
              </dd>
            </dl>
          )}

          {res.valid && (
            <div className="mt-5">
              <button type="button" onClick={mark} disabled={use.bus} className={btn}>
                {use.bus ? 'Memproses...' : 'Tandai Sudah Digunakan'}
              </button>
              <p className="mt-2 text-[15px] font-light text-white/60">Setelah ditandai, tiket yang sama tidak bisa dipakai lagi.</p>
            </div>
          )}
          <Flash err={use.err} />
        </section>
      )}
    </AdminShell>
  )
}
