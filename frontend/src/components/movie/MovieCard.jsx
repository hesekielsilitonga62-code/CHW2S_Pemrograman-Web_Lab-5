import { Link } from 'react-router-dom'
import Poster from './Poster.jsx'
import Rating from './Rating.jsx'

export default function MovieCard({ fil }) {
  const len = fil.title.length
  const siz = len <= 16 ? 'text-[30px]' : len <= 23 ? 'text-[27px]' : 'text-[22px]'
  const soo = fil.status === 'soon'

  return (
    <Link
      to={`/film/${fil.id}/jadwal`}
      className="group block"
      aria-label={soo ? `Lihat ${fil.title}, segera tayang` : `Pesan tiket ${fil.title}`}
    >
      <article>
        <Poster
          fil={fil}
          loading="lazy"
          width="308"
          height="437"
          cls="h-[437px] w-full rounded-lg object-cover transition group-hover:brightness-110"
        />
        <h3 className={`mt-2 font-josefin font-bold leading-tight group-hover:text-yellow ${siz}`}>{fil.title}</h3>
        <p className="text-[20px] font-light">
          {fil.year} | {fil.genre} | {fil.duration}
        </p>
        <div className="mt-3 flex items-center justify-between">
          {soo ? (
            <span className="flex h-[36px] min-w-[97px] items-center justify-center rounded-lg bg-yellow px-3 text-[20px] font-light whitespace-nowrap text-black transition group-hover:brightness-95">
              Coming Soon
            </span>
          ) : (
            <span className="flex h-[36px] min-w-[97px] items-center justify-center rounded-lg bg-yellow px-3 text-[20px] font-light whitespace-nowrap text-black transition group-hover:brightness-95">
              Buy Ticket
            </span>
          )}
          <Rating val={fil.rating} cls="pr-2 text-[20px]" />
        </div>
      </article>
    </Link>
  )
}
