import { createContext, useContext, useEffect, useState } from 'react'
import { pos } from '../data/posters.js'
import { api } from '../services/api.js'

const Ctx = createContext(null)

const nor = (row) => ({
  id: row.id,
  title: row.title,
  year: row.year,
  genre: row.genre,
  duration: `${Math.floor(row.durationMinutes / 60)}h ${row.durationMinutes % 60}m`,
  rating: row.rating,
  status: row.status === 'upcoming' ? 'soon' : 'now',
  producer: row.producer,
  director: row.director,
  author: row.author,
  cast: row.cast,
  synopsis: row.synopsis,
  trailer: row.trailer || '',
  poster: pos[row.id] || null,
})

export function MoviesProvider({ children }) {
  const [mov, setMov] = useState([])
  const [bus, setBus] = useState(true)
  const [err, setErr] = useState('')
  const [tri, setTri] = useState(0)

  useEffect(() => {
    setBus(true)
    setErr('')
    api('/movies')
      .then((out) => setMov(out.movies.map(nor)))
      .catch((exc) => setErr(exc.message))
      .finally(() => setBus(false))
  }, [tri])

  const find = (id) => mov.find((term) => term.id === id) || null

  return (
    <Ctx.Provider value={{ movies: mov, find, busy: bus, error: err, retry: () => setTri((term) => term + 1) }}>
      {children}
    </Ctx.Provider>
  )
}

export const useMovies = () => useContext(Ctx)
