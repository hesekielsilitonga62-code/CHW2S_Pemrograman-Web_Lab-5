export default function Poster({ fil, cls = '', ...res }) {
  if (!fil.poster) {
    return (
      <div
        role="img"
        aria-label={fil.title}
        className={`flex items-center justify-center bg-red/40 p-4 text-center font-josefin text-[24px] font-bold text-white/80 ${cls}`}
      >
        {fil.title}
      </div>
    )
  }
  return <img src={fil.poster} alt={fil.title} className={cls} {...res} />
}
