import { Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import RequireAuth from './components/auth/RequireAuth.jsx'
import RequireAdmin from './components/auth/RequireAdmin.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { MoviesProvider } from './context/MoviesContext.jsx'
import Beranda from './pages/Beranda.jsx'
import SemuaFilm from './pages/SemuaFilm.jsx'
import Login from './pages/Login.jsx'
import SignUp from './pages/SignUp.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import Seat from './pages/Seat.jsx'
import JamDanTanggal from './pages/JamDanTanggal.jsx'
import Pembayaran from './pages/Pembayaran.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Profile from './pages/Profile.jsx'
import Favorit from './pages/Favorit.jsx'
import Tiket from './pages/Tiket.jsx'
import AboutUs from './pages/AboutUs.jsx'
import ContactUs from './pages/ContactUs.jsx'
import NotFound from './pages/NotFound.jsx'
import Admin from './pages/Admin.jsx'
import AdminFilm from './pages/AdminFilm.jsx'
import AdminBioskop from './pages/AdminBioskop.jsx'
import AdminJadwal from './pages/AdminJadwal.jsx'
import AdminTransaksi from './pages/AdminTransaksi.jsx'
import AdminValidasi from './pages/AdminValidasi.jsx'

export default function App() {
  return (
    <AuthProvider>
      <MoviesProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Beranda />} />
            <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
            <Route path="/admin/film" element={<RequireAdmin><AdminFilm /></RequireAdmin>} />
            <Route path="/admin/bioskop" element={<RequireAdmin><AdminBioskop /></RequireAdmin>} />
            <Route path="/admin/jadwal-tayang" element={<RequireAdmin><AdminJadwal /></RequireAdmin>} />
            <Route path="/admin/transaksi" element={<RequireAdmin><AdminTransaksi /></RequireAdmin>} />
            <Route path="/admin/validasi" element={<RequireAdmin><AdminValidasi /></RequireAdmin>} />
            <Route path="/film" element={<SemuaFilm />} />
            <Route path="/film/:id/kursi" element={<Seat />} />
            <Route path="/film/:id/jadwal" element={<JamDanTanggal />} />
            <Route path="/film/:id/pembayaran" element={<RequireAuth><Pembayaran /></RequireAuth>} />
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
            <Route path="/tiket/:id" element={<RequireAuth><Tiket /></RequireAuth>} />
            <Route path="/favorit" element={<Favorit />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </MoviesProvider>
    </AuthProvider>
  )
}
