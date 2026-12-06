import { useState } from 'react'
import AdminShell from '../components/admin/AdminShell.jsx'
import { Card, Field, Flash, btn, dan, inp, sec, sml } from '../components/admin/ui.jsx'
import Notice from '../components/ui/Notice.jsx'
import { useMovies } from '../context/MoviesContext.jsx'
import useAction from '../hooks/useAction.js'
import useFetch from '../hooks/useFetch.js'
import useTitle from '../hooks/useTitle.js'
import { api } from '../services/api.js'
import { key, par, rup } from '../utils/format.js'

const TIM = ['10:00', '13:00', '16:00', '19:00']

const dfm = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

function ShowForm({ init, movies, studios, done, cancel }) {
  const edit = Boolean(init.id)
  const tom = new Date()
  tom.setDate(tom.getDate() + 1)
  const [val, setVal] = useState({
    movieId: init.movieId || movies[0]?.id || '',
    studioId: init.studioId || studios[0]?.id || '',
    date: init.date || key(tom),
    time: init.time || '19:00',
    price: init.price || 50000,
  })
  const { bus, err, run } = useAction()
  const set = (name) => (eve) => setVal({ ...val, [name]: eve.target.value })

  const sub = async (eve) => {
    eve.preventDefault()
    const out = await run(() =>
      api(edit ? `/admin/showtimes/${init.id}` : '/admin/showtimes', {
        method: edit ? 'PUT' : 'POST',
        body: { ...val, studioId: Number(val.studioId), price: Number(val.price) },
      }),
    )
    if (out) done(edit ? 'Jadwal diperbarui.' : 'Jadwal ditambahkan.')
  }

  return (
    <Card title={edit ? 'Ubah Jadwal' : 'Tambah Jadwal'} cls="mb-6">
      <form onSubmit={sub} className="grid gap-4 md:grid-cols-3">
        <Field label="Film">
          <select className={inp} value={val.movieId} onChange={set('movieId')} required>
            {movies.map((fil) => (
              <option key={fil.id} value={fil.id} className="bg-blue">
                {fil.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Bioskop / studio">
          <select className={inp} value={val.studioId} onChange={set('studioId')} required>
            {studios.map((stu) => (
              <option key={stu.id} value={stu.id} className="bg-blue">
                {stu.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Harga tiket (Rp)">
          <input className={inp} type="number" min="1000" step="1000" value={val.price} onChange={set('price')} required />
        </Field>
        <Field label="Tanggal tayang">
          <input className={inp} type="date" value={val.date} onChange={set('date')} required />
        </Field>
        <Field label="Jam tayang">
          <input className={inp} type="time" value={val.time} onChange={set('time')} required />
        </Field>
        <div className="flex items-end gap-3">
          <button type="submit" disabled={bus} className={btn}>
            {bus ? 'Menyimpan...' : 'Simpan'}
          </button>
          <button type="button" onClick={cancel} className={sec}>
            Batal
          </button>
        </div>
        <div className="md:col-span-3">
          <Flash err={err} />
        </div>
      </form>
    </Card>
  )
}

function Generate({ movies, done }) {
  const [val, setVal] = useState({ movieId: '', days: 7, price: 50000, times: TIM })
  const { bus, err, ok, run } = useAction()

  const tog = (clo) =>
    setVal({ ...val, times: val.times.includes(clo) ? val.times.filter((term) => term !== clo) : [...val.times, clo].sort() })

  const sub = async (eve) => {
    eve.preventDefault()
    const out = await run(() =>
      api('/admin/showtimes/generate', {
        method: 'POST',
        body: { movieId: val.movieId || undefined, days: Number(val.days), price: Number(val.price), times: val.times },
      }),
    )
    if (out?.message) done(out.message)
  }

  return (
    <Card title="Buat Jadwal Otomatis" cls="mb-6">
      <p className="mb-3 text-[17px] font-light text-white/80">
        Membuat jadwal beberapa hari ke depan sekaligus. Studio yang kosong dipilih otomatis; jadwal yang sudah ada dilewati.
      </p>
      <form onSubmit={sub} className="grid gap-4 md:grid-cols-4">
        <Field label="Film">
          <select className={inp} value={val.movieId} onChange={(eve) => setVal({ ...val, movieId: eve.target.value })}>
            <option value="" className="bg-blue">
              Semua film yang sedang tayang
            </option>
            {movies.map((fil) => (
              <option key={fil.id} value={fil.id} className="bg-blue">
                {fil.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Jumlah hari (1 - 14)">
          <input className={inp} type="number" min="1" max="14" value={val.days} onChange={(eve) => setVal({ ...val, days: eve.target.value })} required />
        </Field>
        <Field label="Harga tiket (Rp)">
          <input className={inp} type="number" min="1000" step="1000" value={val.price} onChange={(eve) => setVal({ ...val, price: eve.target.value })} required />
        </Field>
        <fieldset>
          <legend className="mb-1 text-[16px] font-light text-white/80">Jam tayang</legend>
          <div className="flex flex-wrap gap-2">
            {TIM.map((clo) => (
              <button
                key={clo}
                type="button"
                aria-pressed={val.times.includes(clo)}
                onClick={() => tog(clo)}
                className={`h-[36px] cursor-pointer rounded-full px-3 text-[16px] font-light ${val.times.includes(clo) ? 'bg-yellow text-black' : 'bg-white/10'}`}
              >
                {clo}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="md:col-span-4">
          <button type="submit" disabled={bus || val.times.length === 0} className={btn}>
            {bus ? 'Membuat...' : 'Buat Jadwal'}
          </button>
          <Flash err={err} ok={ok} />
        </div>
      </form>
    </Card>
  )
}

export default function AdminJadwal() {
  useTitle('Kelola Jadwal Tayang')
  const [dte, setDte] = useState('')
  const [fil, setFil] = useState('')
  const [all, setAll] = useState(false)
  const qs = new URLSearchParams()
  if (dte) qs.set('date', dte)
  if (fil) qs.set('movieId', fil)
  if (all) qs.set('all', '1')
  const sho = useFetch(`/admin/showtimes?${qs.toString()}`)
  const mov = useFetch('/admin/movies')
  const cin = useFetch('/admin/cinemas')
  const [edt, setEdt] = useState(null)
  const [gen, setGen] = useState(false)
  const [msg, setMsg] = useState('')
  const act = useAction()

  const movies = (mov.dat?.movies || []).filter((term) => term.status !== 'ended')
  const studios = (cin.dat?.cinemas || []).flatMap((term) => term.studios.map((stu) => ({ id: stu.id, label: `${term.name} - ${stu.name}` })))
  const rows = sho.dat?.showtimes || []
  const ready = mov.dat && cin.dat

  const fin = (txt) => {
    setEdt(null)
    setMsg(txt)
    sho.retry()
  }

  const del = async (row) => {
    if (!window.confirm(`Hapus jadwal ${row.movieTitle} pada ${row.date} pukul ${row.time}?`)) return
    setMsg('')
    const out = await act.run(() => api(`/admin/showtimes/${row.id}`, { method: 'DELETE' }))
    if (out) fin('Jadwal dihapus.')
  }

  return (
    <AdminShell title="Kelola Jadwal Tayang">
      <Notice bus={!ready && (mov.bus || cin.bus)} err={mov.err || cin.err} retry={() => { mov.retry(); cin.retry() }} cls="mb-6" />

      {ready && studios.length === 0 && (
        <p className="mb-6 text-[18px] font-light text-yellow">Belum ada studio. Tambahkan bioskop dan studio dulu di menu Bioskop & Studio.</p>
      )}

      {ready && studios.length > 0 && (
        <>
          {edt ? (
            <ShowForm key={edt.id || 'baru'} init={edt} movies={movies} studios={studios} done={fin} cancel={() => setEdt(null)} />
          ) : (
            <div className="mb-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setMsg('')
                  setEdt({})
                }}
                className={btn}
              >
                Tambah Jadwal
              </button>
              <button type="button" onClick={() => setGen(!gen)} className={sec} aria-expanded={gen}>
                {gen ? 'Tutup Jadwal Otomatis' : 'Buat Jadwal Otomatis'}
              </button>
            </div>
          )}
          {gen && (
            <Generate
              movies={movies}
              done={(txt) => {
                setMsg(txt)
                sho.retry()
              }}
            />
          )}
        </>
      )}

      <Card title="Daftar Jadwal">
        <div className="mb-4 grid gap-4 md:grid-cols-4">
          <Field label="Tanggal">
            <input className={inp} type="date" value={dte} onChange={(eve) => setDte(eve.target.value)} />
          </Field>
          <Field label="Film">
            <select className={inp} value={fil} onChange={(eve) => setFil(eve.target.value)}>
              <option value="" className="bg-blue">
                Semua film
              </option>
              {(mov.dat?.movies || []).map((term) => (
                <option key={term.id} value={term.id} className="bg-blue">
                  {term.title}
                </option>
              ))}
            </select>
          </Field>
          <label className="flex items-end gap-2 pb-2 text-[17px] font-light">
            <input type="checkbox" checked={all} onChange={(eve) => setAll(eve.target.checked)} className="h-5 w-5 accent-[#ffc600]" />
            Tampilkan jadwal yang sudah lewat
          </label>
          {dte && (
            <div className="flex items-end">
              <button type="button" onClick={() => setDte('')} className={sec}>
                Hapus filter tanggal
              </button>
            </div>
          )}
        </div>
        <Flash err={act.err} ok={msg} />
        <Notice bus={sho.bus && !sho.dat} err={sho.err} retry={sho.retry} cls="my-4" />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[17px] font-light">
            <thead>
              <tr className="border-b border-white/20 text-white/70">
                <th className="py-2 pr-3 font-light">Tanggal</th>
                <th className="py-2 pr-3 font-light">Jam</th>
                <th className="py-2 pr-3 font-light">Film</th>
                <th className="py-2 pr-3 font-light">Bioskop / Studio</th>
                <th className="py-2 pr-3 font-light">Harga</th>
                <th className="py-2 pr-3 font-light">Terjual</th>
                <th className="py-2 font-light">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-white/10">
                  <td className="py-2 pr-3">{par(row.date) ? dfm.format(par(row.date)) : row.date}</td>
                  <td className="py-2 pr-3">{row.time}</td>
                  <td className="py-2 pr-3 font-bold">{row.movieTitle}</td>
                  <td className="py-2 pr-3">
                    {row.cinema} - {row.studio}
                  </td>
                  <td className="py-2 pr-3">{rup(row.price)}</td>
                  <td className="py-2 pr-3">
                    {row.sold}/{row.capacity}
                  </td>
                  <td className="py-2">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => { setMsg(''); setEdt(row) }} className={`${sec} ${sml}`}>
                        Ubah
                      </button>
                      <button type="button" disabled={act.bus} onClick={() => del(row)} className={`${dan} ${sml}`}>
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {sho.dat && rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-white/60">
                    Tidak ada jadwal.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </AdminShell>
  )
}
