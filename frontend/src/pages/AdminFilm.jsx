import { useState } from 'react'
import AdminShell from '../components/admin/AdminShell.jsx'
import { Card, Field, Flash, area, btn, dan, inp, sec, sml } from '../components/admin/ui.jsx'
import Poster from '../components/movie/Poster.jsx'
import Notice from '../components/ui/Notice.jsx'
import { useMovies } from '../context/MoviesContext.jsx'
import { pos } from '../data/posters.js'
import useAction from '../hooks/useAction.js'
import useFetch from '../hooks/useFetch.js'
import useTitle from '../hooks/useTitle.js'
import { api } from '../services/api.js'
import { readImage } from '../utils/image.js'

const STA = { now_showing: 'Sedang tayang', upcoming: 'Segera tayang', ended: 'Berakhir' }

const BLANK = {
  title: '',
  year: new Date().getFullYear(),
  durationMinutes: 120,
  genres: [],
  rating: '4.0',
  producer: '',
  director: '',
  author: '',
  cast: '',
  synopsis: '',
  poster: '',
  status: 'upcoming',
  trailer: '',
}

const thumb = (mov) => ({ title: mov.title, poster: mov.poster || pos[mov.id] || null })

function FilmForm({ init, genres, done, cancel }) {
  const edit = Boolean(init.id)
  const [val, setVal] = useState({
    ...BLANK,
    ...init,
    rating: String(init.rating ?? BLANK.rating),
    poster: init.poster || '',
    trailer: init.trailer || '',
    genres: init.genres || [],
  })
  const { bus, err, run } = useAction()

  const set = (key) => (eve) => setVal({ ...val, [key]: eve.target.value })

  const tog = (gid) =>
    setVal({ ...val, genres: val.genres.includes(gid) ? val.genres.filter((term) => term !== gid) : [...val.genres, gid] })

  const pic = async (eve) => {
    const fil = eve.target.files?.[0]
    eve.target.value = ''
    if (!fil) return
    await run(async () => setVal({ ...val, poster: await readImage(fil) }))
  }

  const sub = async (eve) => {
    eve.preventDefault()
    const out = await run(() =>
      api(edit ? `/admin/movies/${encodeURIComponent(init.id)}` : '/admin/movies', {
        method: edit ? 'PUT' : 'POST',
        body: { ...val, year: Number(val.year), durationMinutes: Number(val.durationMinutes) },
      }),
    )
    if (out) done(edit ? 'Film diperbarui.' : 'Film ditambahkan.')
  }

  const prv = thumb({ id: init.id, title: val.title || 'Thumbnail', poster: val.poster })

  return (
    <Card title={edit ? `Ubah Film: ${init.title}` : 'Tambah Film'}>
      <form onSubmit={sub} className="flex flex-col gap-8 md:flex-row">
        <div className="flex w-full flex-col gap-2 md:w-[240px] md:shrink-0">
          <span className="text-[16px] font-light text-white/80">Thumbnail</span>
          <Poster fil={prv} cls="aspect-[2/3] w-full rounded-lg object-cover" />
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pic} aria-label="Unggah thumbnail" className="w-full text-[15px] font-light" />
          <input
            type="url"
            value={val.poster.startsWith('data:') ? '' : val.poster}
            onChange={set('poster')}
            placeholder="atau tempel URL gambar"
            aria-label="URL thumbnail"
            className={inp}
          />
          {val.poster && (
            <button type="button" onClick={() => setVal({ ...val, poster: '' })} className={`${sec} ${sml}`}>
              Hapus thumbnail
            </button>
          )}
        </div>

        <div className="grid min-w-0 flex-1 gap-4 md:grid-cols-2">
          <Field label="Judul" cls="md:col-span-2">
            <input className={inp} value={val.title} onChange={set('title')} required maxLength={150} />
          </Field>
          <Field label="Tahun Rilis">
            <input className={inp} type="number" min="1900" max="2100" value={val.year} onChange={set('year')} required />
          </Field>
          <Field label="Durasi (menit)">
            <input className={inp} type="number" min="1" max="600" value={val.durationMinutes} onChange={set('durationMinutes')} required />
          </Field>

          <fieldset className="md:col-span-2">
            <legend className="mb-1 text-[16px] font-light text-white/80">Genre (pilih 1 sampai 4)</legend>
            <div className="flex flex-wrap gap-2">
              {genres.map((gen) => {
                const act = val.genres.includes(gen.id)
                return (
                  <button
                    key={gen.id}
                    type="button"
                    aria-pressed={act}
                    onClick={() => tog(gen.id)}
                    className={`h-[36px] cursor-pointer rounded-full px-4 text-[16px] font-light transition ${act ? 'bg-yellow text-black' : 'bg-white/10 text-white hover:bg-white/20'}`}
                  >
                    {gen.name}
                  </button>
                )
              })}
              {genres.length === 0 && <span className="text-[16px] font-light text-white/60">Belum ada genre. Tambahkan dulu di tab Genre.</span>}
            </div>
          </fieldset>

          <Field label="Rating (0 - 5)">
            <input className={inp} type="number" step="0.1" min="0" max="5" value={val.rating} onChange={set('rating')} required />
          </Field>
          <Field label="Status">
            <select className={inp} value={val.status} onChange={set('status')}>
              {Object.entries(STA).map(([key, lab]) => (
                <option key={key} value={key} className="bg-blue">
                  {lab}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Produser">
            <input className={inp} value={val.producer} onChange={set('producer')} maxLength={200} />
          </Field>
          <Field label="Direktur">
            <input className={inp} value={val.director} onChange={set('director')} maxLength={150} />
          </Field>
          <Field label="Author">
            <input className={inp} value={val.author} onChange={set('author')} maxLength={200} />
          </Field>
          <Field label="Pemeran">
            <input className={inp} value={val.cast} onChange={set('cast')} maxLength={1000} />
          </Field>
          <Field label="URL Trailer" cls="md:col-span-2">
            <input className={inp} type="url" value={val.trailer || ''} onChange={set('trailer')} placeholder="https://www.youtube.com/watch?v=..." />
          </Field>
          <Field label="Sinopsis" cls="md:col-span-2">
            <textarea className={area} value={val.synopsis} onChange={set('synopsis')} maxLength={3000} />
          </Field>

          <div className="flex flex-wrap items-center gap-3 md:col-span-2">
            <button type="submit" disabled={bus} className={btn}>
              {bus ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button type="button" onClick={cancel} className={sec}>
              Batal
            </button>
          </div>
          <div className="md:col-span-2">
            <Flash err={err} />
          </div>
        </div>
      </form>
    </Card>
  )
}

function Genres({ genres, reload }) {
  const [nam, setNam] = useState('')
  const [edt, setEdt] = useState(null)
  const { bus, err, ok, run } = useAction()

  const add = async (eve) => {
    eve.preventDefault()
    const out = await run(() => api('/admin/genres', { method: 'POST', body: { name: nam } }), 'Genre ditambahkan.')
    if (out) {
      setNam('')
      reload()
    }
  }

  const ren = async (eve) => {
    eve.preventDefault()
    const out = await run(() => api(`/admin/genres/${edt.id}`, { method: 'PUT', body: { name: edt.name } }), 'Genre diperbarui.')
    if (out) {
      setEdt(null)
      reload()
    }
  }

  const del = async (gen) => {
    if (!window.confirm(`Hapus genre "${gen.name}"?`)) return
    const out = await run(() => api(`/admin/genres/${gen.id}`, { method: 'DELETE' }), 'Genre dihapus.')
    if (out) reload()
  }

  return (
    <Card title="Daftar Genre">
      <form onSubmit={add} className="flex flex-wrap items-end gap-3">
        <Field label="Genre baru" cls="w-full max-w-[320px]">
          <input className={inp} value={nam} onChange={(eve) => setNam(eve.target.value)} maxLength={40} required />
        </Field>
        <button type="submit" disabled={bus} className={btn}>
          Tambah Genre
        </button>
      </form>
      <Flash err={err} ok={ok} />
      <ul className="mt-5 grid gap-2 md:grid-cols-2">
        {genres.map((gen) => (
          <li key={gen.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-white/10 px-3 py-2">
            {edt?.id === gen.id ? (
              <form onSubmit={ren} className="flex w-full flex-wrap items-center gap-2">
                <input
                  className={`${inp} !h-[36px] max-w-[200px]`}
                  value={edt.name}
                  onChange={(eve) => setEdt({ ...edt, name: eve.target.value })}
                  aria-label={`Nama genre ${gen.name}`}
                  maxLength={40}
                  required
                />
                <button type="submit" disabled={bus} className={`${btn} ${sml}`}>
                  Simpan
                </button>
                <button type="button" onClick={() => setEdt(null)} className={`${sec} ${sml}`}>
                  Batal
                </button>
              </form>
            ) : (
              <>
                <span className="mr-auto text-[18px] font-light">
                  {gen.name} <span className="text-[15px] text-white/60">({gen.movies} film)</span>
                </span>
                <button type="button" onClick={() => setEdt({ id: gen.id, name: gen.name })} className={`${sec} ${sml}`}>
                  Ubah
                </button>
                <button type="button" onClick={() => del(gen)} className={`${dan} ${sml}`}>
                  Hapus
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}

export default function AdminFilm() {
  useTitle('Kelola Film dan Genre')
  const mov = useFetch('/admin/movies')
  const gen = useFetch('/admin/genres')
  const pub = useMovies()
  const [tab, setTab] = useState('film')
  const [edt, setEdt] = useState(null)
  const [msg, setMsg] = useState('')
  const { bus, err, run } = useAction()

  const reload = () => {
    mov.retry()
    gen.retry()
    pub.retry()
  }

  const done = (txt) => {
    setEdt(null)
    setMsg(txt)
    reload()
  }

  const del = async (fil) => {
    if (!window.confirm(`Hapus film "${fil.title}" beserta jadwal tayangnya?`)) return
    setMsg('')
    const out = await run(() => api(`/admin/movies/${encodeURIComponent(fil.id)}`, { method: 'DELETE' }))
    if (out) {
      setMsg('Film dihapus.')
      reload()
    }
  }

  const movies = mov.dat?.movies || []
  const genres = gen.dat?.genres || []

  return (
    <AdminShell title="Kelola Film dan Genre">
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Film atau genre">
        {[
          ['film', 'Film'],
          ['genre', 'Genre'],
        ].map(([key, lab]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`h-[40px] cursor-pointer rounded-lg px-5 text-[18px] font-light transition ${tab === key ? 'bg-yellow text-black' : 'bg-white/10 hover:bg-white/20'}`}
          >
            {lab}
          </button>
        ))}
      </div>

      <Notice bus={(mov.bus && !mov.dat) || (gen.bus && !gen.dat)} err={mov.err || gen.err} retry={reload} cls="mb-6" />

      {tab === 'genre' && mov.dat && gen.dat && <Genres genres={genres} reload={reload} />}

      {tab === 'film' && mov.dat && gen.dat && (
        <>
          {edt ? (
            <FilmForm key={edt.id || 'baru'} init={edt} genres={genres} done={done} cancel={() => setEdt(null)} />
          ) : (
            <Card title="Daftar Film">
              <button
                type="button"
                onClick={() => {
                  setMsg('')
                  setEdt({})
                }}
                className={btn}
              >
                Tambah Film
              </button>
              <Flash err={err} ok={msg} />
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-[17px] font-light">
                  <thead>
                    <tr className="border-b border-white/20 text-white/70">
                      <th className="py-2 pr-3 font-light">Film</th>
                      <th className="py-2 pr-3 font-light">Genre</th>
                      <th className="py-2 pr-3 font-light">Durasi</th>
                      <th className="py-2 pr-3 font-light">Rating</th>
                      <th className="py-2 pr-3 font-light">Status</th>
                      <th className="py-2 font-light">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movies.map((fil) => (
                      <tr key={fil.id} className="border-b border-white/10 align-middle">
                        <td className="py-2 pr-3">
                          <div className="flex items-center gap-3">
                            <Poster fil={thumb(fil)} loading="lazy" cls="h-[72px] w-[48px] shrink-0 rounded object-cover" />
                            <div>
                              <div className="font-bold">{fil.title}</div>
                              <div className="text-[15px] text-white/60">{fil.year}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2 pr-3">{fil.genre}</td>
                        <td className="py-2 pr-3">{fil.durationMinutes} mnt</td>
                        <td className="py-2 pr-3">{fil.rating}</td>
                        <td className="py-2 pr-3">{STA[fil.status]}</td>
                        <td className="py-2">
                          <div className="flex gap-2">
                            <button type="button" onClick={() => setEdt(fil)} className={`${sec} ${sml}`}>
                              Ubah
                            </button>
                            <button type="button" disabled={bus} onClick={() => del(fil)} className={`${dan} ${sml}`}>
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {movies.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-white/60">
                          Belum ada film.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </AdminShell>
  )
}
