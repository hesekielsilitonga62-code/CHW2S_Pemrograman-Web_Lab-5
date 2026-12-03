import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Layout, { PosterImage } from '../components/Layout';
import { apiFetch, rupiah } from '../api';
import { useAuth } from '../context/AuthContext';

const SERVICE_FEE = 4200;
const PAYMENT_METHODS = ['Dana', 'Gopay', 'Ovo', 'Bank'];

export default function Pembayaran() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const showtimeId = params.get('showtimeId');
  const seats = params.getAll('seat');

  const [showtime, setShowtime] = useState(null);
  const [method, setMethod] = useState('Dana');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!showtimeId) return;
    apiFetch(`/api/showtimes/${showtimeId}/seats`)
      .then((res) => setShowtime(res.showtime))
      .catch((err) => setError(err.message));
  }, [showtimeId]);

  const qty = seats.length;
  const ticketPrice = showtime?.ticket_price || 0;
  const total = qty > 0 ? ticketPrice * qty + SERVICE_FEE : 0;

  const handlePay = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await apiFetch('/api/transactions', {
        method: 'POST',
        body: JSON.stringify({
          showtime_id: Number(showtimeId),
          seats,
          payment_method: method,
        }),
      });
      navigate(`/tiket/${res.transaction.booking_code}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <main className="mx-auto w-full max-w-[823px] px-4 py-10">
        {error && <p className="mb-4 rounded-lg bg-red p-4 text-yellow">{error}</p>}

        {showtime && (
          <>
            <div className="flex flex-col gap-6 md:flex-row">
              <PosterImage
                src={showtime.poster_path}
                alt={showtime.title}
                className="h-[440px] w-full rounded-lg object-cover md:w-[310px] md:shrink-0"
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="m-0 font-['Josefin_Sans',sans-serif] text-[44px] font-bold leading-none">
                    {showtime.title}
                  </h1>
                  <span className="text-[16px] font-light">
                    <span className="text-yellow">&#9733;</span> {showtime.rating}
                  </span>
                </div>

                <p className="m-0 mt-2 text-[17px] font-light">
                  {showtime.venue_name}, {showtime.studio_name} ({showtime.studio_type})
                </p>
                <p className="m-0 text-[17px] font-light">
                  {showtime.show_date}, {showtime.show_time}
                </p>

                <section className="mt-4 rounded-lg bg-red px-4 py-3">
                  <h2 className="m-0 font-['Josefin_Sans',sans-serif] text-[22px] font-normal">Detail Transaksi</h2>
                  <dl className="m-0 mt-1 grid grid-cols-[1fr_auto] gap-x-8 text-[17px] font-light">
                    <dt>{qty} Tiket</dt>
                    <dd className="m-0">{seats.join(', ') || '-'}</dd>
                    <dt>{showtime.studio_type}</dt>
                    <dd className="m-0">{rupiah(ticketPrice)} x {qty}</dd>
                    <dt>Biaya Layanan</dt>
                    <dd className="m-0">{rupiah(SERVICE_FEE)} x {qty > 0 ? 1 : 0}</dd>
                  </dl>
                </section>

                <section className="mt-4 rounded-lg bg-red px-4 py-3">
                  <h2 className="m-0 font-['Josefin_Sans',sans-serif] text-[22px] font-normal">Metode Pembayaran</h2>
                  <form id="payment-form" onSubmit={handlePay} className="mt-1 space-y-1">
                    {PAYMENT_METHODS.map((m) => (
                      <label key={m} className="flex cursor-pointer items-center justify-between text-[17px] font-light">
                        {m}
                        <input
                          type="radio"
                          name="payment"
                          value={m}
                          checked={method === m}
                          onChange={() => setMethod(m)}
                          className="h-4 w-4 accent-yellow"
                        />
                      </label>
                    ))}
                  </form>
                </section>
              </div>
            </div>

            {!user && (
              <p className="mt-4 rounded-lg bg-red/80 p-3 text-center text-yellow">
                Silakan <Link to="/login" className="font-bold text-yellow underline">Login</Link> terlebih dahulu untuk menyelesaikan pembayaran.
              </p>
            )}

            <section className="mt-5 overflow-hidden rounded-lg">
              <div className="flex items-center justify-between bg-red px-4 py-3">
                <span className="text-[24px] font-bold">Total Bayar</span>
                <span className="text-[24px] font-bold">{rupiah(total)}</span>
              </div>
              <button
                type="submit"
                form="payment-form"
                disabled={qty === 0 || submitting}
                className="block h-[48px] w-full cursor-pointer border-0 bg-yellow font-['Josefin_Sans',sans-serif] text-[24px] text-black transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? 'Memproses...' : 'Lakukan Pembayaran'}
              </button>
            </section>
          </>
        )}
      </main>
    </Layout>
  );
}
