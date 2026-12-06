import { Link } from 'react-router-dom'
import AdminShell from '../components/admin/AdminShell.jsx'
import Notice from '../components/ui/Notice.jsx'
import useFetch from '../hooks/useFetch.js'
import useTitle from '../hooks/useTitle.js'

const fit = [
  ['/admin/film', 'Kelola Film dan Genre', 'Menambah, mengubah, dan menghapus data film dan genre.'],
  ['/admin/bioskop', 'Kelola Bioskop, Studio, dan Kursi', 'Mengatur data bioskop, studio, dan denah kursi.'],
  ['/admin/jadwal-tayang', 'Kelola Jadwal Tayang', 'Mengatur jadwal, studio, dan harga tiket.'],
  ['/admin/transaksi', 'Kelola Transaksi', 'Memantau status pemesanan dan pembayaran.'],
  ['/admin/validasi', 'Validasi Tiket', 'Memeriksa keabsahan tiket melalui kode booking.'],
]

export default function Admin() {
  useTitle('Dashboard Admin')
  const { dat, err, bus, retry } = useFetch('/admin/summary')
  const sum = dat?.summary

  const stat = sum && [
    ['Film tayang', sum.nowShowing],
    ['Segera tayang', sum.upcoming],
    ['Genre', sum.genres],
    ['Bioskop', sum.cinemas],
    ['Studio', sum.studios],
    ['Jadwal mendatang', sum.showtimes],
    ['Menunggu bayar', sum.pending],
    ['Transaksi selesai', sum.paid],
  ]

  return (
    <AdminShell title="Dashboard Admin">
      <Notice bus={bus} err={err} retry={retry} cls="mb-6" />
      {stat && (
        <dl className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {stat.map(([lab, val]) => (
            <div key={lab} className="rounded-xl bg-white/10 px-4 py-3">
              <dt className="text-[15px] font-light text-white/70">{lab}</dt>
              <dd className="font-josefin text-[32px] leading-tight font-bold text-yellow">{val}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {fit.map(([to, tit, des]) => (
          <Link key={to} to={to} className="rounded-xl bg-red p-5 transition hover:brightness-125">
            <h2 className="font-josefin text-[26px] leading-tight font-bold text-yellow">{tit}</h2>
            <p className="mt-2 text-[18px] font-light">{des}</p>
          </Link>
        ))}
      </div>
    </AdminShell>
  )
}
