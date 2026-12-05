import HeroCarousel from '../components/movie/HeroCarousel.jsx'
import MovieSection from '../components/movie/MovieSection.jsx'
import Notice from '../components/ui/Notice.jsx'
import { ban } from '../data/banners.js'
import { useMovies } from '../context/MoviesContext.jsx'
import useTitle from '../hooks/useTitle.jsx'

export default function Beranda() {
  useTitle('')
  const { movies, busy, error, retry } = useMovies()
  const now = movies.filter((term) => term.status === 'now')
  const soo = movies.filter((term) => term.status === 'soon')

  return (
    <>
      <h1 className="sr-only">Tiketan, pesan tiket bioskop online</h1>
      <HeroCarousel sli={ban} />
      <main className="mx-auto w-full max-w-[1440px] px-4 md:px-[74px]">
        <Notice bus={busy} err={error} retry={retry} />
        {!busy && !error && (
          <>
            <MovieSection
              tit="Explore Movies"
              sub="Most watched movies recently in cinema"
              to="/film?status=now"
              mov={now}
              cls="mt-[70px]"
            />
            <MovieSection
              tit="Upcoming Movies"
              sub="Prepare yourself to see a new plot"
              to="/film?status=soon"
              mov={soo}
              cls="mt-[70px] mb-[80px]"
            />
          </>
        )}
      </main>
    </>
  )
}
