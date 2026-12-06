import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import NotFound from './NotFound.jsx'
import MovieTitle from '../components/movie/MovieTitle.jsx'
import Poster from '../components/movie/Poster.jsx'
import Notice from '../components/ui/Notice.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useMovies } from '../context/MoviesContext.jsx'
import useTitle from '../hooks/useTitle.js'
import useFetch from '../hooks/useFetch.js'
import { fee, opt } from '../constants/booking.js'
import { api } from '../services/api.js'
import { sea, tot } from '../utils/booking.js'
import { val } from '../utils/schedule.js'
import { lon, par, rup } from '../utils/format.js'

export default function Pembayaran() {
  const { id } = useParams()
  const [que] = useSearchParams()
  const nav = useNavigate()
  const loc = useLocation()
  const { logout } = useAuth()
  const { find, busy: mbs } = useMovies()
  const [met, setMet] = useState(opt[0])
  const [err, setErr] = useState('')
  const [bus, setBus] = useState(false)
  const fil = find(id)
  useTitle(fil ? `Pembayaran ${fil.title}` : '')
  const tgl = que.get('d') || ''
  const jam = que.get('t') || ''
  const jad = useFetch(fil && fil.status === 'now' && tgl && jam ? `/tickets/taken?movieId=${encodeURIComponent(id)}&date=${tgl}&time=${jam}` : null)
  const pri = jad.dat?.price || 0
  const ven = jad.dat ? `${jad.dat.cinema}, ${jad.dat.studio}` : jad.bus ? 'Memuat jadwal...' : '-'

  if (mbs) return <Notice bus />
  if (!fil) return <NotFound mes="Film tidak ditemukan" />
  if (fil.status !== 'now') return <Navigate to={`/film/${id}/jadwal`} replace />

  const cho = sea(que)
  const qty = cho.length
  const dte = par(que.get('d'))
  const hou = que.get('t') || ''
  const cnt = qty > 0 ? 1 : 0
  const sum = tot(qty, pri)
  const sok = val(dte, hou)
  const dis = qty === 0 || !sok || !pri
  const sch = sok ? `${lon(dte)}, ${hou}` : '-'
  const bac = `/film/${id}/kursi?d=${que.get('d')}&t=${hou}`

  const sub = async (eve) => {
    eve.preventDefault()
    if (dis || bus) return
    setBus(true)
    setErr('')
    try {
      const out = await api('/tickets', {
        method: 'POST',
        body: { movieId: fil.id, date: que.get('d'), time: hou, seats: cho, method: met },
      })
      nav(`/tiket/${out.ticket.id}`, { replace: true })
    } catch (exc) {
      if (exc.status === 401) {
        await logout()
        nav('/login', { state: { from: loc.pathname + loc.search } })
        return
      }
      setErr(
        exc.taken?.length
          ? `Kursi ${exc.taken.join(', ')} sudah dipesan orang lain. Pilih kursi lain dulu.`
          : exc.message,
      )
      setBus(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-[823px] px-4 py-6 md:px-0 md:py-10">
      <div className="flex flex-col gap-6 md:flex-row">
        <Poster fil={fil} cls="h-auto w-full rounded-lg object-cover md:h-[440px] md:w-[310px] md:shrink-0" />

        <div className="flex min-w-0 flex-1 flex-col">
          <MovieTitle fil={fil} />

          <p className="mt-2 text-[17px] leading-tight font-light">{ven}</p>
          <p className="text-[17px] leading-tight font-light">{sch}</p>

          <section className="mt-4 rounded-lg bg-red px-3 py-2">
            <h2 className="font-josefin text-[24px] leading-tight font-normal">Detail Transaksi</h2>
            <dl className="grid grid-cols-[1fr_auto] gap-x-8 text-[17px] leading-snug font-light md:grid-cols-[1fr_1fr]">
              <dt>{qty} Tiket</dt>
              <dd>{qty ? cho.join(', ') : 'Belum ada kursi'}</dd>
              <dt>Reguler</dt>
              <dd>
                {rup(pri)} x {qty}
              </dd>
              <dt>Biaya Layanan</dt>
              <dd>
                {rup(fee)} x {cnt}
              </dd>
            </dl>
          </section>

          <section className="mt-4 rounded-lg bg-red px-3 py-2">
            <h2 className="font-josefin text-[24px] leading-tight font-normal">Metode Pembayaran</h2>
            <form id="payment-form" onSubmit={sub}>
              <fieldset>
                <legend className="sr-only">Pilih metode pembayaran</legend>
                {opt.map((term) => (
                  <label
                    key={term}
                    className="flex cursor-pointer items-center justify-between py-2 text-[17px] leading-[1.45] font-light"
                  >
                    {term}
                    <input
                      type="radio"
                      name="payment"
                      value={term}
                      checked={met === term}
                      onChange={() => setMet(term)}
                      className="radio-pay mr-3 md:mr-[14px]"
                    />
                  </label>
                ))}
              </fieldset>
            </form>
          </section>
        </div>
      </div>

      <section className="mt-5 overflow-hidden rounded-lg">
        <div className="flex items-center justify-between bg-red px-4 py-3">
          <span className="text-[25px] font-bold">Total Bayar</span>
          <span className="text-[24px] font-bold">{rup(sum)}</span>
        </div>
        <button
          type="submit"
          form="payment-form"
          disabled={dis}
          aria-disabled={bus}
          className="block h-[48px] w-full cursor-pointer bg-yellow font-josefin text-[26px] text-black transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-wait aria-disabled:opacity-70"
        >
          {bus ? 'Memproses...' : 'Lakukan Pembayaran'}
        </button>
      </section>
      {dis && (
        <p role="status" className="mt-3 text-center text-[17px] font-light text-yellow">
          {qty === 0
            ? 'Belum ada kursi yang dipilih. Kembali dan pilih kursi dulu.'
            : jad.err || (!sok ? 'Jadwal tidak valid atau sudah lewat. Kembali dan pilih jadwal lagi.' : 'Memuat harga tiket...')}
        </p>
      )}
      {err && (
        <p role="alert" className="mt-3 text-center text-[17px] font-light text-yellow">
          {err}{' '}
          <Link to={bac} className="underline">
            Pilih kursi lagi
          </Link>
        </p>
      )}
    </main>
  )
}
