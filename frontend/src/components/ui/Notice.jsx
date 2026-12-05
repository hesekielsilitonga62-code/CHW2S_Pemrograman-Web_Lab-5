export default function Notice({ bus, err, retry, cls = 'mt-10' }) {
  if (bus) {
    return (
      <p role="status" className={`${cls} text-center text-[20px] font-light text-white/80`}>
        Memuat...
      </p>
    )
  }
  if (!err) return null
  return (
    <div role="alert" className={`${cls} flex flex-col items-center gap-4 text-center`}>
      <p className="max-w-[560px] text-[20px] font-light text-yellow">{err}</p>
      {retry && (
        <button
          type="button"
          onClick={retry}
          className="h-[44px] cursor-pointer rounded-lg bg-yellow px-6 text-[20px] font-light text-black transition hover:brightness-95"
        >
          Coba Lagi
        </button>
      )}
    </div>
  )
}
