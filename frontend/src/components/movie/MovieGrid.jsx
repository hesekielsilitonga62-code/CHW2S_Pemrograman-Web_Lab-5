import MovieCard from './MovieCard.jsx'

export default function MovieGrid({ mov }) {
  return (
    <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {mov.map((term) => (
        <MovieCard key={term.id} fil={term} />
      ))}
    </div>
  )
}
