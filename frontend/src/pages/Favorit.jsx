import EmptyState from '../components/ui/EmptyState.jsx'
import MovieGrid from '../components/movie/MovieGrid.jsx'
import Notice from '../components/ui/Notice.jsx'
import { useMovies } from '../context/MoviesContext.jsx'
import useTitle from '../hooks/useTitle.js'
import * as fav from '../services/favoriteStorage.js'

export default function Favorit() {
  useTitle('Film Favorit')
  const { find, busy, error, retry } = useMovies()
  const res = fav.lis().map(find).filter(Boolean)

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-10 md:px-[74px]">
      <h1 className="font-josefin text-[48px] leading-none font-bold md:text-[56px]">Film Favorit</h1>

      <Notice bus={busy} err={error} retry={retry} />
      {busy || error ? null : res.length > 0 ? (
        <MovieGrid mov={res} />
      ) : (
        <EmptyState
          mes="Belum ada film favorit. Buka halaman sebuah film lalu tekan ikon hati untuk menyimpannya di sini."
          act="Cari Film"
        />
      )}
    </main>
  )
}
