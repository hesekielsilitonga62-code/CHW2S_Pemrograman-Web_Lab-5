import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import sea from '../../assets/images/icons/search.svg'
import das from '../../assets/images/icons/dashboard.svg'
import pro from '../../assets/images/icons/profile.svg'

export default function Header() {
  const nav = useNavigate()
  const { user } = useAuth()
  const [que, setQue] = useState('')

  const sub = (eve) => {
    eve.preventDefault()
    const val = que.trim()
    nav(val ? `/film?q=${encodeURIComponent(val)}` : '/film')
  }

  return (
    <header className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 bg-red px-4 py-3 sm:h-[87px] sm:flex-nowrap sm:py-0 md:px-14">
      <Link to="/" className="mr-auto flex min-h-[44px] items-center text-[32px] sm:mr-0 font-bold leading-none text-yellow sm:text-[32px] md:text-[43px]">
        TIKETAN
      </Link>

      <form
        role="search"
        onSubmit={sub}
        className="order-last flex h-[44px] w-full min-w-0 items-center sm:order-none sm:mx-auto sm:flex-1 sm:max-w-[688px] gap-3 rounded-2xl bg-white/10 px-3 [box-shadow:0px_6px_15px_0px_rgba(0,0,0,0.25)] focus-within:ring-2 focus-within:ring-yellow"
      >
        <img src={sea} alt="" className="h-[29px] w-[29px]" />
        <input
          type="search"
          value={que}
          onChange={(eve) => setQue(eve.target.value)}
          placeholder="Search movie here"
          aria-label="Cari film"
          className="w-full min-w-0 bg-transparent text-[19px] font-light text-yellow outline-none placeholder:text-yellow"
        />
      </form>

      <nav className="flex items-center gap-5 sm:gap-10">
        {user?.role === 'admin' && (
          <Link to="/admin" className="flex min-h-[44px] items-center text-[19px] font-light text-yellow hover:underline">
            Admin
          </Link>
        )}
        <Link to="/dashboard" className="flex min-h-[44px] items-center">
          <img src={das} alt="Tiket saya" className="h-[29px] w-[41px]" />
        </Link>
        <Link to={user ? '/profile' : '/login'} className="flex min-h-[44px] items-center">
          <img src={pro} alt="Akun" className="h-[29px] w-[30px]" />
        </Link>
      </nav>
    </header>
  )
}
