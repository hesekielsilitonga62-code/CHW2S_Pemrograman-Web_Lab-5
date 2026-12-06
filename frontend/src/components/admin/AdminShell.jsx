import { NavLink } from 'react-router-dom'

const tab = [
  ['/admin', 'Ringkasan', true],
  ['/admin/film', 'Film & Genre', false],
  ['/admin/bioskop', 'Bioskop & Studio', false],
  ['/admin/jadwal-tayang', 'Jadwal Tayang', false],
  ['/admin/transaksi', 'Transaksi', false],
  ['/admin/validasi', 'Validasi Tiket', false],
]

export default function AdminShell({ title, children }) {
  return (
    <main className="mx-auto w-full max-w-[1240px] px-4 py-8 md:px-10">
      <h1 className="font-josefin text-[40px] leading-none font-bold md:text-[48px]">{title}</h1>
      <nav aria-label="Menu admin" className="mt-5 flex flex-wrap gap-2">
        {tab.map(([to, lab, end]) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex h-[40px] items-center rounded-lg px-4 text-[17px] font-light transition ${
                isActive ? 'bg-yellow text-black' : 'bg-white/10 text-white hover:bg-white/20'
              }`
            }
          >
            {lab}
          </NavLink>
        ))}
      </nav>
      <div className="mt-8">{children}</div>
    </main>
  )
}
