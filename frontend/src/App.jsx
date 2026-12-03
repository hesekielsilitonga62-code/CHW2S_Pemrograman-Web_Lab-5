import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Beranda from './pages/Beranda';
import MovieSchedule from './pages/MovieSchedule';
import SeatSelect from './pages/SeatSelect';
import Pembayaran from './pages/Pembayaran';
import Dashboard from './pages/Dashboard';
import Tiket from './pages/Tiket';
import Login from './pages/Login';
import Profile from './pages/Profile';
import { AboutUs, ContactUs } from './pages/InfoPages';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Beranda />} />
          <Route path="/movies/:slug" element={<MovieSchedule />} />
          <Route path="/seats/:showtimeId" element={<SeatSelect />} />
          <Route path="/checkout" element={<Pembayaran />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tiket/:bookingCode" element={<Tiket />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/contact" element={<ContactUs />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
