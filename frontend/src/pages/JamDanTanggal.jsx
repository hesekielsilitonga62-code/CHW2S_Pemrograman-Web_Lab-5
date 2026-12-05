import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import NotFound from './NotFound.jsx'
import MovieTitle from '../components/movie/MovieTitle.jsx'
import Poster from '../components/movie/Poster.jsx'
import TrailerButton from '../components/movie/TrailerButton.jsx'
import Notice from '../components/ui/Notice.jsx'
import { useMovies } from '../context/MoviesContext.jsx'
import useTitle from '../hooks/useTitle.js'
import { day, pri, tim } from '../constants/booking.js'
import { key, lon } from '../utils/format.js'
import { pas } from '../utils/schedule.js'
import * as fav from '../services/favoriteStorage.js'

const sty = {
  dateBase: 'flex h-[100px] w-[100px] flex-col items-center justify-center rounded-lg leading-tight transition',
  dateIdle: 'cursor-pointer bg-red text-white/75 hover:text-white',
  dateActive: 'cursor-pointer bg-yellow text-black',
  dateOff: 'cursor-not-allowed bg-red/40 text-white/40',
  timeBase: 'h-[44px] w-[100px] rounded-lg border text-[22px] font-light transition',
  timeIdle: 'cursor-pointer border-black/60 bg-black/60 text-white hover:border-yellow',
  timeActive: 'cursor-pointer border-yellow bg-yellow text-black',
  timeOff: 'cursor-not-allowed border-black/30 bg-transparent text-black/40',
}

const fmt = {
  mon: new Intl.DateTimeFormat('en-US', { month: 'short' }),
  wee: new Intl.DateTimeFormat('en-US', { weekday: 'short' }),
}

const inf = [
  ['Genre Film', 'genre'],
  ['Producer', 'producer'],
  ['Director', 'director'],
  ['Author', 'author'],
  ['Cast', 'cast'],
]

export default function JamDanTanggal() {
  const { id } = useParams()
  const nav = useNavigate()
  const { find, busy } = useMovies()
  const fil = find(id)
  useTitle(fil ? `${fil.status === 'soon' ? 'Segera Tayang' : 'Jadwal'} ${fil.title}` : '')
  const now = useMemo(() => new Date(), [])
  const dat = useMemo(
    () => Array.from({ length: day }, (term, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)),
    [now],
  )
  const has = (dte) => tim.some((term) => !pas(dte, term, now))

  const [sel, setSel] = useState(() => dat.find(has) || null)
  const [clo, setClo] = useState('')
  const [lov, setLov] = useState(() => fav.has(id))
  const [mes, setMes] = useState('')

  if (busy) return <Notice bus />
  if (!fil) return <NotFound mes="Film tidak ditemukan" />

  const soo = fil.status === 'soon'

  const pic = (dte) => {
    setSel(dte)
    setClo('')
    setMes('')
  }

  const con = () => {
    if (!sel || !clo) {
      setMes('Pilih jam tayang dulu sebelum lanjut.')
      return
    }
    const nex = new URLSearchParams({ d: key(sel), t: clo })
    nav(`/film/${id}/kursi?${nex.toString()}`)
  }

  return (
    <main className="px-4 pt-6 pb-[100px] md:px-0 md:pt-10">
      <section className="mx-auto flex w-full max-w-[850px] flex-col gap-6 md:flex-row md:gap-[52px]">
        <div className="w-full md:w-[308px] md:shrink-0">
          <Poster fil={fil} cls="h-auto w-full rounded-lg object-cover md:h-[437px]" />
          <div className="mt-1 flex gap-[10px]">
            <TrailerButton fil={fil} />
            <button
              type="button"
              aria-label={lov ? 'Hapus dari favorit' : 'Tambah ke favorit'}
              aria-pressed={lov}
              onClick={() => setLov(fav.tog(id))}
              className="flex h-[44px] w-[52px] cursor-pointer items-center justify-center rounded-lg bg-yellow transition hover:brightness-95"
            >
              <svg
                viewBox="0 0 24 24"
                className={`h-[24px] w-[24px] stroke-red stroke-2 transition ${lov ? 'fill-red' : 'fill-transparent'}`}
                aria-hidden="true"
              >
                <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 2.7 4.5 6.3 4.5c2.1 0 3.9 1.1 5.7 3.2 1.8-2.1 3.6-3.2 5.7-3.2 3.6 0 5.4 3.7 3.9 7.2C19.5 16.4 12 21 12 21z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <MovieTitle fil={fil} big="text-[56px] md:text-[64px]" rat="text-[18px]" />

          <dl className="mt-2 text-[19px] leading-8 font-light">
            {inf.map(([lab, fie]) => (
              <div key={fie} className="grid grid-cols-[110px_20px_1fr]">
                <dt>{lab}</dt>
                <span aria-hidden="true">:</span>
                <dd>{fil[fie]}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-10 font-josefin text-[30px] leading-tight font-bold">Synopsis</h2>
          <p className="max-w-[500px] text-[19px] leading-8 font-light">{fil.synopsis}</p>
        </div>
      </section>

      {soo ? (
        <section className="mx-auto mt-14 w-full max-w-[1063px] overflow-hidden rounded-lg" aria-label="Jadwal tayang">
          <div className="flex h-[55px] items-center bg-yellow px-[13px]">
            <h2 className="font-josefin text-[24px] font-bold text-black md:text-[30px]">Coming Soon</h2>
          </div>
          <div className="bg-red px-3 py-6">
            <p className="text-[22px] leading-snug font-light">
              Film ini belum tayang, jadi tiketnya belum bisa dipesan. Jadwal dan kursi akan dibuka saat film mulai
              tayang.
            </p>
          </div>
        </section>
      ) : (
        <>
          <section className="mx-auto mt-10 w-full max-w-[1236px]" aria-label="Pilih tanggal">
            <div role="group" className="flex flex-wrap justify-center gap-3 md:gap-5">
              {dat.map((term) => {
                const off = !has(term)
                const act = term === sel
                return (
                  <button
                    key={key(term)}
                    type="button"
                    disabled={off}
                    aria-pressed={act}
                    onClick={() => pic(term)}
                    className={`${sty.dateBase} ${off ? sty.dateOff : act ? sty.dateActive : sty.dateIdle}`}
                  >
                    <span className="text-[19px] font-light">{fmt.mon.format(term)}</span>
                    <span className="text-[32px] font-bold">{term.getDate()}</span>
                    <span className="text-[19px] font-light">{fmt.wee.format(term)}</span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="mx-auto mt-14 w-full max-w-[1063px] overflow-hidden rounded-lg" aria-label="Pilih jam">
            <div className="flex h-[55px] items-center bg-yellow px-[13px]">
              <h2 className="font-josefin text-[24px] font-bold text-black md:text-[30px]">{sel ? lon(sel) : ''}</h2>
            </div>
            <div className="bg-red px-3 pt-3 pb-6">
              <p className="text-[26px] leading-tight">
                <span className="font-bold">Reguler</span>
                <span className="ml-3 font-light">Rp {pri.toLocaleString('id-ID')}</span>
              </p>
              <div role="group" className="mt-2 flex flex-wrap gap-3">
                {tim.map((term) => {
                  const off = !sel || pas(sel, term, now)
                  const act = clo === term
                  return (
                    <button
                      key={term}
                      type="button"
                      disabled={off}
                      aria-pressed={act}
                      onClick={() => {
                        setClo(term)
                        setMes('')
                      }}
                      className={`${sty.timeBase} ${off ? sty.timeOff : act ? sty.timeActive : sty.timeIdle}`}
                    >
                      {term}
                    </button>
                  )
                })}
              </div>
            </div>
          </section>

          <div className="mx-auto mt-6 flex w-full max-w-[1063px] flex-wrap items-center justify-between gap-4">
            <p role="alert" className="min-h-[28px] text-[18px] font-light text-yellow">
              {mes}
            </p>
            <button
              type="button"
              onClick={con}
              className="h-[44px] w-[180px] cursor-pointer rounded-lg bg-yellow text-[20px] font-light text-black transition hover:brightness-95"
            >
              Lanjut
            </button>
          </div>
        </>
      )}
    </main>
  )
}
