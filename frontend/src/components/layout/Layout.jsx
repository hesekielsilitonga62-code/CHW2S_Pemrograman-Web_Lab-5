import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import BackButton from './BackButton.jsx'

export default function Layout() {
  const loc = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      {loc.pathname !== '/' && <BackButton />}
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}
