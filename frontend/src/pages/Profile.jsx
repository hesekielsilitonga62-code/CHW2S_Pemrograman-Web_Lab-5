import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import pro from '../assets/images/icons/profile.svg'
import { useAuth } from '../context/AuthContext.jsx'
import { useMovies } from '../context/MoviesContext.jsx'
import useFetch from '../hooks/useFetch.js'
import useTitle from '../hooks/useTitle.js'
import PencilIcon from '../components/ui/PencilIcon.jsx'
import { rup, stu } from '../utils/format.js'

const sum =
  'block cursor-pointer list-none border-b border-white/10 py-3 text-[20px] font-light text-white marker:content-none hover:text-yellow [&::-webkit-details-marker]:hidden'

const sum2 = sum.replace('block ', 'flex items-center gap-3 ')

export default function Profile() {
  useTitle('Profil')
  const nav = useNavigate()
  const { user, rename, logout } = useAuth()
  const [nam, setNam] = useState(user.name)
  const [err, setErr] = useState('')
  const [don, setDon] = useState('')
  const [bus, setBus] = useState(false)
  const { find } = useMovies()
  const { dat } = useFetch('/tickets')
  const all = dat?.tickets || []

  const sav = async (eve) => {
    eve.preventDefault()
    if (bus) return
    setBus(true)
    setErr('')
    setDon('')
    try {
      await rename(nam)
      setDon('Nama berhasil diperbarui.')
    } catch (exc) {
      setErr(exc.message)
    }
    setBus(false)
  }

  const out = async () => {
    nav('/login', { replace: true })
    await logout()
  }

  return (
    <main className="mx-auto flex w-full max-w-[823px] flex-col items-center px-4 py-10 md:py-[50px]">
      <div className="flex h-[200px] w-[200px] items-center justify-center rounded-full border-[8px] border-yellow">
        <img src={pro} alt="Foto profil" className="h-[100px] w-[100px]" />
      </div>

      <h1 className="mt-4 text-center font-josefin text-[40px] leading-none font-bold">{user.name}</h1>
      <p className="mt-1 text-[16px] font-light">
        {user.email} &middot; {user.membership}
      </p>

      <nav className="mt-8 w-full max-w-[420px]" aria-label="Menu profil">
        <Link to="/dashboard" className={sum}>
          Film Saya
        </Link>

        <details>
          <summary className={sum2}>
            <PencilIcon />
            Ubah Nama
          </summary>
          <form onSubmit={sav} className="pb-4">
            <label htmlFor="nama" className="sr-only">
              Nama baru
            </label>
            <input
              id="nama"
              type="text"
              value={nam}
              onChange={(eve) => setNam(eve.target.value)}
              minLength={2}
              maxLength={100}
              autoComplete="name"
              required
              className="h-[44px] w-full rounded-lg bg-[#e9e9e9] px-4 text-[20px] text-black outline-none focus:ring-2 focus:ring-yellow"
            />
            <button
              type="submit"
              aria-disabled={bus}
              className="mt-3 h-[44px] cursor-pointer rounded-lg bg-yellow px-6 text-[20px] font-light text-black transition hover:brightness-95 aria-disabled:cursor-wait aria-disabled:opacity-70"
            >
              {bus ? 'Menyimpan...' : 'Simpan'}
            </button>
            <p role={err ? 'alert' : 'status'} className="mt-2 min-h-[24px] text-[17px] font-light text-yellow">
              {err || don}
            </p>
          </form>
        </details>

        <details>
          <summary className={sum}>Riwayat Transaksi ({all.length})</summary>
          <ul className="pb-3 text-[17px] font-light text-white/80">
            {all.length === 0 && <li>Belum ada transaksi.</li>}
            {all.map((term) => (
              <li key={term.id}>
                <Link to={`/tiket/${term.id}`} className="hover:text-yellow">
                  {find(term.movieId)?.title || term.movieId} &middot; {term.seats.length} tiket &middot; {rup(term.total)}
                  {term.status !== 'selesai' && ` · ${stu[term.status].toLowerCase()}`}
                </Link>
              </li>
            ))}
          </ul>
        </details>

        <Link to="/favorit" className={sum}>
          Favorit
        </Link>

        {user.role === 'admin' && (
          <Link to="/admin" className={`${sum} !text-yellow`}>
            Dashboard Admin
          </Link>
        )}

        <details>
          <summary className={sum}>Bantuan</summary>
          <p className="pb-3 text-[17px] font-light text-white/80">
            Ada kendala? Hubungi tim Tiketan Kelompok CHW2S lewat chw2s@gmail.com.
          </p>
        </details>
      </nav>

      <button
        type="button"
        onClick={out}
        className="mt-8 flex min-h-[44px] cursor-pointer items-center text-[20px] font-light text-[#ff4d4d] hover:underline"
      >
        Keluar
      </button>
    </main>
  )
}
