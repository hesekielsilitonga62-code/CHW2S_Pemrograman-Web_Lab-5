import { Link } from 'react-router-dom'
import CancelButton from '../components/ticket/CancelButton.jsx'
import Poster from '../components/movie/Poster.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Notice from '../components/ui/Notice.jsx'
import { useMovies } from '../context/MoviesContext.jsx'
import useFetch from '../hooks/useFetch.js'
import useTitle from '../hooks/useTitle.js'
import { lon, par, stu } from '../utils/format.js'
import { sta } from '../utils/schedule.js'

export default function Dashboard() {
  useTitle('Daftar Film')
  const { dat, err, bus, retry } = useFetch('/tickets')
  const { find, busy } = useMovies()
  const all = (dat?.tickets || []).filter((term) => find(term.movieId))

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-10 md:px-[74px]">
      <h1 className="text-center font-josefin text-[48px] leading-none font-bold md:text-[56px]">Daftar Film</h1>

      <Notice bus={(bus && !dat) || busy} err={err} retry={retry} />
      {(bus && !dat) || busy || err ? null : all.length === 0 ? (
        <EmptyState mes="Kamu belum punya tiket. Pilih film dan jadwalnya, tiketmu akan muncul di sini." act="Cari Film" />
      ) : (
        <div className="mt-10 flex flex-wrap justify-center gap-8">
          {all.map((term) => {
            const fil = find(term.movieId)
            const dte = par(term.date)
            const pen = term.status === 'pending' && !sta(term.date, term.time)
            return (
              <article key={term.id} className="w-[260px]">
                <Poster fil={fil} loading="lazy" cls="h-[366px] w-full rounded-lg object-cover" />
                <h2 className="mt-2 font-josefin text-[24px] leading-tight font-bold">{fil.title}</h2>
                <p className="text-[17px] leading-tight font-light">
                  {dte ? lon(dte) : term.date}, {term.time}
                </p>
                <p className="text-[17px] leading-tight font-light">Kursi: {term.seats.join(', ')}</p>
                <p className="text-[17px] leading-tight font-bold text-yellow">{stu[term.status]}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    to={`/tiket/${term.id}`}
                    className="flex h-[44px] w-[120px] items-center justify-center rounded-lg bg-yellow text-[20px] font-light text-black transition hover:brightness-95"
                  >
                    Lihat Tiket
                  </Link>
                  {pen && <CancelButton id={term.id} lab="Batalkan" done={retry} cls="!px-3" />}
                  {term.status === 'batal' && (
                    <CancelButton id={term.id} mode="delete" lab="Hapus" done={retry} cls="!px-3" />
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}
