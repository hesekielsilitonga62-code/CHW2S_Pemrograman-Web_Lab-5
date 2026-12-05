export default function TrailerButton({ fil }) {
  const url =
    fil.trailer ||
    `https://www.youtube.com/results?search_query=${encodeURIComponent(`${fil.title} official trailer`)}`

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-[44px] flex-1 cursor-pointer items-center justify-center rounded-lg bg-yellow text-[20px] font-light text-black transition hover:brightness-95"
    >
      Watch Trailer
      <span className="sr-only"> (buka YouTube di tab baru)</span>
    </a>
  )
}
