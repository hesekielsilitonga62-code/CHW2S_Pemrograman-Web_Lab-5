import { useSearchParams } from 'react-router-dom'
import MovieGrid from '../components/movie/MovieGrid.jsx'
import Notice from '../components/ui/Notice.jsx'
import { useMovies } from '../context/MoviesContext.jsx'
import useTitle from '../hooks/useTitle.js'

const tab = [
  { key: 'all', lab: 'Semua' },
  { key: 'now', lab: 'Sedang Tayang' },
  { key: 'soon', lab: 'Akan Tayang' },
]

export default function SemuaFilm() {
  useTitle('Semua Film')
  const { movies: mov, busy, error, retry } = useMovies()
  const [que, setQue] = useSearchParams()
  const sta = que.get('status') || 'all'
  const txt = (que.get('q') || '').trim().toLowerCase()

  const res = mov.filter(
    (term) =>
      (sta === 'all' || term.status === sta) &&
      (!txt || term.title.toLowerCase().includes(txt) || term.genre.toLowerCase().includes(txt)),
  )

  const cha = (key) => {
    const nex = new URLSearchParams(que)
    if (key === 'all') nex.delete('status')
    else nex.set('status', key)
    setQue(nex)
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-10 md:px-[74px]">
      <h1 className="font-josefin text-[48px] leading-none font-bold md:text-[56px]">Semua Film</h1>
      {txt && <p className="mt-2 text-[20px] font-light">Hasil pencarian untuk &ldquo;{que.get('q')}&rdquo;</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        {tab.map((term) => (
          <button
            key={term.key}
            type="button"
            onClick={() => cha(term.key)}
            aria-pressed={sta === term.key}
            className={`h-[44px] cursor-pointer rounded-lg px-4 text-[20px] font-light transition ${
              sta === term.key ? 'bg-yellow text-black' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {term.lab}
          </button>
        ))}
      </div>

      <Notice bus={busy} err={error} retry={retry} />
      {busy || error ? null : res.length > 0 ? (
        <MovieGrid mov={res} />
      ) : (
        <p className="mt-10 text-center text-[20px] font-light text-white/80">
          Tidak ada film yang cocok. Coba kata kunci lain atau pilih tab Semua.
        </p>
      )}
    </main>
  )
}
