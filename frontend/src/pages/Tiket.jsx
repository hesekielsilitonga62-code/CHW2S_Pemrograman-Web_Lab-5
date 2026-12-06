import { useNavigate, useParams } from 'react-router-dom'
import NotFound from './NotFound.jsx'
import MovieTitle from '../components/movie/MovieTitle.jsx'
import Poster from '../components/movie/Poster.jsx'
import CancelButton from '../components/ticket/CancelButton.jsx'
import FinishButton from '../components/ticket/FinishButton.jsx'
import Notice from '../components/ui/Notice.jsx'
import { useMovies } from '../context/MoviesContext.jsx'
import useFetch from '../hooks/useFetch.js'
import useTitle from '../hooks/useTitle.js'
import { lon, par, rup, stu } from '../utils/format.js'
import { sta } from '../utils/schedule.js'

export default function Tiket() {
  const { id } = useParams()
  const nav = useNavigate()
  const { dat, err, sta: cod, bus, retry } = useFetch(`/tickets/${encodeURIComponent(id)}`)
  const { find, busy } = useMovies()
  const tik = dat?.ticket || null
  const fil = tik ? find(tik.movieId) : null
  useTitle(fil ? `Tiket ${fil.title}` : '')

  if (cod === 404) return <NotFound mes="Tiket tidak ditemukan" />
  if (busy || (bus && !tik) || err || !tik) return <Notice bus={bus || busy} err={err} retry={retry} />
  if (!fil) return <NotFound mes="Film tidak ditemukan" />

  const qty = tik.seats.length
  const dte = par(tik.date)
  const pen = tik.status === 'pending'
  const sto = sta(tik.date, tik.time)

  return (
    <main className="mx-auto w-full max-w-[823px] px-4 py-6 md:px-0 md:py-10">
      <div className="flex flex-col gap-6 md:flex-row">
        <Poster fil={fil} cls="h-auto w-full rounded-lg object-cover md:h-[440px] md:w-[310px] md:shrink-0" />

        <div className="flex min-w-0 flex-1 flex-col">
          <MovieTitle fil={fil} />

          <p className="mt-2 text-[17px] leading-tight font-light">
            {tik.cinema}, {tik.studio}
          </p>
          <p className="text-[17px] leading-tight font-light">
            {dte ? lon(dte) : tik.date}, {tik.time}
          </p>
          <p className="text-[17px] leading-tight font-light">Kode booking: {tik.id}</p>
          <p className="text-[17px] leading-tight font-bold text-yellow">
            Status: {tik.validatedAt ? 'Sudah digunakan' : stu[tik.status]}
          </p>

          <section className="mt-4 rounded-lg bg-red px-3 py-2">
            <h2 className="font-josefin text-[24px] leading-tight font-normal">Detail Transaksi</h2>
            <dl className="grid grid-cols-[1fr_auto] gap-x-8 text-[17px] leading-snug font-light md:grid-cols-[1fr_1fr]">
              <dt>{qty} Tiket</dt>
              <dd>{tik.seats.join(', ')}</dd>
              <dt>Reguler</dt>
              <dd>
                {rup(tik.ticketPrice)} x {qty}
              </dd>
              <dt>Biaya Layanan</dt>
              <dd>{rup(tik.serviceFee)} x 1</dd>
            </dl>
          </section>

          <section className="mt-4 flex items-center justify-between rounded-lg bg-red px-3 py-2">
            <h2 className="font-josefin text-[24px] leading-tight font-normal">Metode Pembayaran</h2>
            <span className="mr-3 text-[17px] font-light md:mr-[14px]">{tik.method}</span>
          </section>

          <section className="mt-4 flex items-center justify-between rounded-lg bg-red px-3 py-3">
            <span className="font-josefin text-[24px] leading-tight font-normal">Total Bayar</span>
            <span className="text-[24px] font-normal">{rup(tik.total)}</span>
          </section>

          {pen && !sto && (
            <div className="mt-4 flex flex-wrap items-start gap-3">
              <FinishButton id={tik.id} done={retry} />
              <CancelButton id={tik.id} done={retry} />
            </div>
          )}
          {pen && sto && (
            <p className="mt-4 text-[17px] font-light text-white/80">
              Jadwal tiket ini sudah lewat, jadi statusnya tidak bisa diubah lagi.
            </p>
          )}
          {tik.status === 'batal' && (
            <CancelButton
              id={tik.id}
              mode="delete"
              done={() => nav('/dashboard', { replace: true })}
              cls="mt-4 self-start"
            />
          )}
        </div>
      </div>
    </main>
  )
}
