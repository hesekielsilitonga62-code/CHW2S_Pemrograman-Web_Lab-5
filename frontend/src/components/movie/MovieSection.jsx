import { Link } from 'react-router-dom'
import MovieGrid from './MovieGrid.jsx'

export default function MovieSection({ tit, sub, to, mov, cls = '' }) {
  return (
    <section className={cls}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-josefin text-[34px] font-bold leading-none">{tit}</h2>
          <p className="text-[20px] font-light">{sub}</p>
        </div>
        <Link to={to} className="flex min-h-[44px] shrink-0 items-center text-[20px] font-bold text-white hover:underline">
          See all
        </Link>
      </div>
      <MovieGrid mov={mov} />
    </section>
  )
}
