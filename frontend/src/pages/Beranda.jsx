import { useEffect, useState } from 'react'
import HeroCarousel from '../components/movie/HeroCarousel.jsx'
import MovieSection from '../components/movie/MovieSection.jsx'
import { ban } from '../data/banners.js'
import { mov } from '../data/movies.js'
import useTitle from '../hooks/useTitle.js'
import { api } from '../services/api.js'

const extractList = (res, keys) => {
  if (Array.isArray(res)) return res
  for (const k of keys) {
    if (Array.isArray(res?.[k])) return res[k]
  }
  return null
}

const normalizeStatus = (item) => {
  const raw = String(item?.status ?? item?.movie_status ?? '').toLowerCase()
  if (raw.includes('soon') || raw.includes('upcoming')) return 'soon'
  if (raw.includes('now')) return 'now'
  return raw
}

export default function Beranda() {
  useTitle('')
  const [banners, setBanners] = useState(ban)
  const [movies, setMovies] = useState(mov)

  useEffect(() => {
    let active = true

    async function loadBeranda() {
      // Coba ambil data movies dari backend
      try {
        const movieRes = await api('/movies')
        const list = extractList(movieRes, ['movies', 'data', 'items'])
        if (active && list && list.length > 0) {
          setMovies(
            list.map((m) => ({
              ...m,
              status: normalizeStatus(m),
            }))
          )
        }
      } catch (err) {
        console.error('Gagal memuat daftar film:', err)
      }

      // Coba ambil data banners jika endpoint /banners tersedia
      try {
        const bannerRes = await api('/banners')
        const list = extractList(bannerRes, ['banners', 'data', 'items'])
        if (active && list && list.length > 0) {
          setBanners(list)
        }
      } catch {
        // Jika /banners tidak ada, tetap pakai data banner bawaan
      }
    }

    loadBeranda()
    return () => {
      active = false
    }
  }, [])

  const now = movies.filter((term) => term.status === 'now')
  const soo = movies.filter((term) => term.status === 'soon')

  return (
    <>
      <h1 className="sr-only">Tiketan, pesan tiket bioskop online</h1>
      <HeroCarousel sli={banners} />
      <main className="mx-auto w-full max-w-[1440px] px-4 md:px-[74px]">
        <MovieSection
          tit="Explore Movies"
          sub="Most watched movies recently in cinema"
          to="/film?status=now"
          mov={now}
          cls="mt-[70px]"
        />
        <MovieSection
          tit="Upcoming Movies"
          sub="Prepare yourself to see a new plot"
          to="/film?status=soon"
          mov={soo}
          cls="mt-[70px] mb-[80px]"
        />
      </main>
    </>
  )
}