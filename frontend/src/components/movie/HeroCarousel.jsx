import { useState } from 'react'
import { Link } from 'react-router-dom'
import arr from '../../assets/images/icons/arrow-left.svg'

export default function HeroCarousel({ sli }) {
  const [act, setAct] = useState(0)
  const tot = sli.length

  const pre = () => setAct((term) => (term - 1 + tot) % tot)
  const nex = () => setAct((term) => (term + 1) % tot)

  return (
    <section className="relative h-[501px] w-full overflow-hidden" aria-roledescription="carousel">
      <div
        className="flex h-full transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${act * 100}%)` }}
      >
        {sli.map((term) => (
          <Link key={term.alt} to={`/film/${term.id}/jadwal`} className="block h-full w-full shrink-0">
            <img src={term.src} alt={term.alt} className="h-full w-full object-cover" />
          </Link>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[140px] bg-linear-to-b from-transparent to-blue" />

      <button
        type="button"
        onClick={pre}
        aria-label="Sebelumnya"
        className="absolute top-1/2 left-3 -translate-y-1/2 cursor-pointer rounded-full bg-black/40 p-2 transition hover:bg-black/60 md:left-24"
      >
        <img src={arr} alt="" className="h-[36px] w-[36px]" />
      </button>
      <button
        type="button"
        onClick={nex}
        aria-label="Berikutnya"
        className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full bg-black/40 p-2 transition hover:bg-black/60 md:right-24"
      >
        <img src={arr} alt="" className="h-[36px] w-[36px] rotate-180" />
      </button>

      <div className="absolute inset-x-0 bottom-1 flex justify-center gap-2">
        {sli.map((term, i) => (
          <button
            key={term.alt}
            type="button"
            onClick={() => setAct(i)}
            aria-label={`Slide ${i + 1}`}
            aria-current={i === act}
            className="flex h-[44px] cursor-pointer items-center justify-center px-2"
          >
            <span
              className={`block h-[10px] rounded-full transition-all motion-reduce:transition-none ${i === act ? 'w-[28px] bg-yellow' : 'w-[10px] bg-white/60'}`}
            />
          </button>
        ))}
      </div>
    </section>
  )
}
