import { Fragment, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import NotFound from './NotFound.jsx'
import Notice from '../components/ui/Notice.jsx'
import { useMovies } from '../context/MoviesContext.jsx'
import useFetch from '../hooks/useFetch.js'
import useTitle from '../hooks/useTitle.js'
import { lon, par } from '../utils/format.js'
import { val } from '../utils/schedule.js'
import '../styles/seat.css'

export default function Seat() {
  const { id } = useParams()
  const nav = useNavigate()
  const [que] = useSearchParams()
  const { find, busy } = useMovies()
  const fil = find(id)
  useTitle(fil ? `Pilih Kursi ${fil.title}` : '')
  const now = useMemo(() => new Date(), [])
  const [sel, setSel] = useState([])
  const [mes, setMes] = useState('')

  const dte = par(que.get('d'))
  const hou = que.get('t') || ''
  const sok = val(dte, hou, now)
  const { dat, err, bus } = useFetch(fil && sok ? `/tickets/taken?movieId=${id}&date=${que.get('d')}&time=${hou}` : null)

  if (busy) return <Notice bus />
  if (!fil) return <NotFound mes="Film tidak ditemukan" />
  if (fil.status !== 'now' || !sok) return <Navigate to={`/film/${id}/jadwal`} replace />

  const occ = dat?.seats || []
  const lay = dat?.layout || null
  const off = lay?.inactive || []
  const per = lay?.perRow || 0
  const ais = lay && lay.aisleAfter > 0 && lay.aisleAfter < per ? lay.aisleAfter : 0
  const cols = ais
    ? `repeat(${ais}, minmax(0, 1fr)) clamp(12px, 2.6vw, 26px) repeat(${per - ais}, minmax(0, 1fr))`
    : `repeat(${per}, minmax(0, 1fr))`

  const tog = (sid) => {
    setMes('')
    setSel(sel.includes(sid) ? sel.filter((term) => term !== sid) : [...sel, sid])
  }

  const res = () => {
    setSel([])
    setMes('')
  }

  const con = () => {
    if (sel.length === 0) {
      setMes('Pilih minimal 1 kursi dulu sebelum lanjut.')
      return
    }
    const nex = new URLSearchParams({ d: que.get('d'), t: hou })
    sel.forEach((term) => nex.append('seat', term))
    nav(`/film/${id}/pembayaran?${nex.toString()}`)
  }

  return (
    <main className="seat-page mx-auto w-full max-w-[1000px] px-4 py-8 md:px-14">
      <h1 className="mb-2 text-center font-josefin text-[clamp(27px,4vw,36px)] font-bold">Select Your Seat</h1>
      <p className="mb-7 text-center text-[18px] font-light">
        {fil.title} &middot; {lon(dte)}, {hou}
        {dat && (
          <>
            <br />
            {dat.cinema} &middot; {dat.studio}
          </>
        )}
      </p>

      <div className="screen-wrap" aria-label="Layar bioskop">
        <div className="screen-curve" />
        <div className="screen-label">Layar Bioskop</div>
      </div>

      <p className="scroll-hint">Geser ke samping untuk melihat semua kursi.</p>
      <div className="seats-scroll" tabIndex={0} role="group" aria-label="Pilih kursi bioskop">
        <section className="seats" style={per > 16 ? { minWidth: `${per * 38}px`, maxWidth: 'none' } : undefined}>
          {lay &&
            lay.rows.map((rw) => (
              <div key={rw} className="seat-row" style={{ gridTemplateColumns: cols }}>
                {Array.from({ length: per }, (term, i) => {
                  const num = i + 1
                  const sid = `${rw}${num}`
                  const act = sel.includes(sid)
                  const ocu = occ.includes(sid)
                  const dis = off.includes(sid)
                  return (
                    <Fragment key={sid}>
                      {ais > 0 && num === ais + 1 && <div aria-hidden="true" />}
                      <button
                        type="button"
                        className={`seat${act ? ' selected' : ''}${ocu ? ' occupied' : ''}${dis ? ' off' : ''}`}
                        aria-label={`Kursi ${sid}${dis ? ', tidak tersedia' : ocu ? ', terisi' : act ? ', dipilih' : ', kosong'}`}
                        aria-pressed={act}
                        disabled={ocu || dis}
                        onClick={() => tog(sid)}
                      >
                        {sid}
                      </button>
                    </Fragment>
                  )
                })}
              </div>
            ))}
        </section>
      </div>

      <div className="legend" aria-label="Keterangan status kursi">
        <span className="legend-item">
          <i className="dot empty" />
          Kosong
        </span>
        <span className="legend-item">
          <i className="dot occupied" />
          Terisi
        </span>
        <span className="legend-item">
          <i className="dot selected" />
          Pilihan kamu
        </span>
        {off.length > 0 && (
          <span className="legend-item">
            <i className="dot off" />
            Tidak tersedia
          </span>
        )}
      </div>

      <Notice bus={bus} err={err} cls="mb-4 mt-2" />
      {err && (
        <p className="mb-4 text-center text-[18px] font-light">
          <Link to={`/film/${id}/jadwal`} className="text-yellow underline">
            Pilih jadwal lain
          </Link>
        </p>
      )}

      <section className="summary" aria-live="polite">
        <div className="summary-top">
          <span className="summary-title">Kursi pilihan kamu</span>
          <span className="count">{sel.length} kursi</span>
        </div>
        <div className="chosen">{sel.length ? sel.join(', ') : 'Belum ada kursi yang dipilih.'}</div>
        <div className="actions">
          <button type="button" className="btn btn-reset" onClick={res}>
            Reset Pilihan
          </button>
          <button type="button" className="btn btn-confirm" onClick={con}>
            Lanjut
          </button>
        </div>
        <div className="message" role="alert">
          {mes}
        </div>
      </section>
    </main>
  )
}
