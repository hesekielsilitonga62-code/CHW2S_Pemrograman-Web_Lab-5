import { useRef, useState } from 'react'

function getYouTubeId(raw) {
  if (!raw) return ''
  const val = String(raw).trim()
  const match = val.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  )
  if (match) return match[1]
  return /^[A-Za-z0-9_-]{11}$/.test(val) ? val : ''
}

export default function TrailerButton({ fil }) {
  const dia = useRef(null)
  const [ope, setOpe] = useState(false)
  const vid = getYouTubeId(fil.trailer)
  const cls =
    'flex h-[44px] flex-1 cursor-pointer items-center justify-center rounded-lg bg-yellow text-[20px] font-light text-black transition hover:brightness-95'

  if (!vid) {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${fil.title} official trailer`)}`
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={cls}>
        Watch Trailer
        <span className="sr-only"> (buka YouTube di tab baru)</span>
      </a>
    )
  }

  return (
    <>
      <button
        type="button"
        className={cls}
        onClick={() => {
          setOpe(true)
          dia.current.showModal()
        }}
      >
        Watch Trailer
      </button>

      <dialog
        ref={dia}
        aria-label={`Trailer ${fil.title}`}
        onClick={(eve) => eve.target === dia.current && dia.current.close()}
        onClose={() => setOpe(false)}
        className="m-auto w-[min(92vw,960px)] rounded-lg bg-blue p-3 text-white backdrop:bg-black/80"
      >
        <div className="mb-3 flex items-center justify-between gap-4">
          <p className="font-josefin text-[24px] font-bold">{fil.title}</p>
          <button
            type="button"
            autoFocus
            onClick={() => dia.current.close()}
            className="h-[44px] cursor-pointer rounded-lg bg-white/10 px-4 text-[20px] font-light hover:bg-white/20"
          >
            Tutup
          </button>
        </div>

        <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
          {ope && (
            <iframe
              title={`Trailer ${fil.title}`}
              src={`https://www.youtube-nocookie.com/embed/${vid}?autoplay=1`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          )}
        </div>
      </dialog>
    </>
  )
}