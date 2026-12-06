import { useState } from 'react'
import AdminShell from '../components/admin/AdminShell.jsx'
import { Card, Field, Flash, badge, btn, dan, inp, sec, sml } from '../components/admin/ui.jsx'
import Notice from '../components/ui/Notice.jsx'
import useAction from '../hooks/useAction.js'
import useFetch from '../hooks/useFetch.js'
import useTitle from '../hooks/useTitle.js'
import { api } from '../services/api.js'
import { par, rup, stu } from '../utils/format.js'

const LIM = 15

const wkt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const tgl = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

export default function AdminTransaksi() {
  useTitle('Kelola Transaksi')
  const [sta, setSta] = useState('')
  const [que, setQue] = useState('')
  const [txt, setTxt] = useState('')
  const [dte, setDte] = useState('')
  const [pag, setPag] = useState(1)
  const act = useAction()
  const [msg, setMsg] = useState('')

  const qs = new URLSearchParams({ page: String(pag), limit: String(LIM) })
  if (sta) qs.set('status', sta)
  if (txt) qs.set('q', txt)
  if (dte) qs.set('date', dte)
  const { dat, err, bus, retry } = useFetch(`/admin/transactions?${qs.toString()}`)
  const rows = dat?.transactions || []
  const sum = dat?.stats
  const pgs = dat ? Math.max(1, Math.ceil(dat.total / LIM)) : 1

  const flt = (fun) => (eve) => {
    fun(eve.target.value)
    setPag(1)
  }

  const find = (eve) => {
    eve.preventDefault()
    setTxt(que.trim())
    setPag(1)
  }

  const chg = async (row, nex) => {
    const lab = nex === 'selesai' ? 'Konfirmasi pembayaran' : 'Batalkan'
    if (!window.confirm(`${lab} untuk transaksi ${row.id}?`)) return
    setMsg('')
    const out = await act.run(() => api(`/admin/transactions/${encodeURIComponent(row.id)}`, { method: 'PATCH', body: { status: nex } }))
    if (out) {
      setMsg(nex === 'selesai' ? `Pembayaran ${row.id} dikonfirmasi.` : `Transaksi ${row.id} dibatalkan.`)
      retry()
    }
  }

  return (
    <AdminShell title="Kelola Transaksi">
      {sum && (
        <dl className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ['Menunggu pembayaran', sum.pending],
            ['Selesai', sum.selesai],
            ['Dibatalkan', sum.batal],
            ['Pendapatan (selesai)', rup(sum.revenue)],
          ].map(([lab, val]) => (
            <div key={lab} className="rounded-xl bg-white/10 px-4 py-3">
              <dt className="text-[15px] font-light text-white/70">{lab}</dt>
              <dd className="font-josefin text-[26px] leading-tight font-bold text-yellow">{val}</dd>
            </div>
          ))}
        </dl>
      )}

      <Card title="Daftar Transaksi">
        <div className="mb-4 grid gap-4 md:grid-cols-4">
          <Field label="Status">
            <select className={inp} value={sta} onChange={flt(setSta)}>
              <option value="" className="bg-blue">
                Semua status
              </option>
              {Object.entries(stu).map(([key, lab]) => (
                <option key={key} value={key} className="bg-blue">
                  {lab}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Tanggal tayang">
            <input className={inp} type="date" value={dte} onChange={flt(setDte)} />
          </Field>
          <form onSubmit={find} className="flex items-end gap-2 md:col-span-2" role="search">
            <Field label="Cari kode, nama, email, atau film" cls="flex-1">
              <input className={inp} value={que} onChange={(eve) => setQue(eve.target.value)} />
            </Field>
            <button type="submit" className={btn}>
              Cari
            </button>
          </form>
        </div>

        <Flash err={act.err} ok={msg} />
        <Notice bus={bus && !dat} err={err} retry={retry} cls="my-4" />

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-[16px] font-light">
            <thead>
              <tr className="border-b border-white/20 text-white/70">
                <th className="py-2 pr-3 font-light">Kode</th>
                <th className="py-2 pr-3 font-light">Pemesan</th>
                <th className="py-2 pr-3 font-light">Film &amp; jadwal</th>
                <th className="py-2 pr-3 font-light">Kursi</th>
                <th className="py-2 pr-3 font-light">Pembayaran</th>
                <th className="py-2 pr-3 font-light">Status</th>
                <th className="py-2 font-light">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-white/10 align-top">
                  <td className="py-2 pr-3 font-bold whitespace-nowrap">
                    {row.id}
                    <div className="text-[13px] font-light text-white/60">{wkt.format(new Date(row.createdAt))}</div>
                  </td>
                  <td className="py-2 pr-3">
                    {row.userName}
                    <div className="text-[14px] text-white/60">{row.userEmail}</div>
                  </td>
                  <td className="py-2 pr-3">
                    {row.movieTitle}
                    <div className="text-[14px] text-white/60">
                      {par(row.date) ? tgl.format(par(row.date)) : row.date}, {row.time} &middot; {row.studio}
                    </div>
                  </td>
                  <td className="py-2 pr-3">{row.seats.join(', ')}</td>
                  <td className="py-2 pr-3 whitespace-nowrap">
                    {rup(row.total)}
                    <div className="text-[14px] text-white/60">{row.method}</div>
                  </td>
                  <td className="py-2 pr-3">
                    <span className={`inline-block rounded-full px-3 py-1 text-[14px] ${badge[row.status]}`}>{stu[row.status]}</span>
                    {row.validatedAt && <div className="mt-1 text-[13px] text-white/60">Sudah digunakan</div>}
                  </td>
                  <td className="py-2">
                    {row.status !== 'batal' && !row.validatedAt && (
                      <div className="flex flex-wrap gap-2">
                        {row.status === 'pending' && (
                          <button type="button" disabled={act.bus} onClick={() => chg(row, 'selesai')} className={`${btn} ${sml}`}>
                            Konfirmasi
                          </button>
                        )}
                        <button type="button" disabled={act.bus} onClick={() => chg(row, 'batal')} className={`${dan} ${sml}`}>
                          Batalkan
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {dat && rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-white/60">
                    Tidak ada transaksi yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {dat && dat.total > LIM && (
          <div className="mt-4 flex items-center justify-between gap-3">
            <button type="button" disabled={pag <= 1} onClick={() => setPag(pag - 1)} className={sec}>
              Sebelumnya
            </button>
            <span className="text-[17px] font-light">
              Halaman {pag} dari {pgs} ({dat.total} transaksi)
            </span>
            <button type="button" disabled={pag >= pgs} onClick={() => setPag(pag + 1)} className={sec}>
              Berikutnya
            </button>
          </div>
        )}
      </Card>
    </AdminShell>
  )
}
