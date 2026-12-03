import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout, { PosterImage } from '../components/Layout';
import { apiFetch, rupiah } from '../api';

export default function Tiket() {
  const { bookingCode } = useParams();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch(`/api/transactions/${bookingCode}`)
      .then((res) => setTicket(res.ticket))
      .catch((err) => setError(err.message));
  }, [bookingCode]);

  return (
    <Layout>
      <main className="mx-auto w-full max-w-[823px] px-4 py-10">
        {error && <p className="rounded-lg bg-red p-4 text-yellow">{error}</p>}
        {ticket && (
          <div className="flex flex-col gap-6 md:flex-row">
            <PosterImage
              src={ticket.poster_path}
              alt={ticket.title}
              className="h-[440px] w-full rounded-lg object-cover md:w-[310px] md:shrink-0"
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="m-0 font-['Josefin_Sans',sans-serif] text-[44px] font-bold leading-none">
                  {ticket.title}
                </h1>
                <span className="text-[16px] font-light">
                  <span className="text-yellow">&#9733;</span> {ticket.rating}
                </span>
              </div>

              <p className="m-0 mt-2 text-[17px] font-light">
                {ticket.venue_name}, {ticket.studio_name} ({ticket.ticket_class})
              </p>
              <p className="m-0 text-[17px] font-light">
                {ticket.show_date}, {ticket.show_time} &middot; Kode: <strong>{ticket.booking_code}</strong>
              </p>

              <section className="mt-4 rounded-lg bg-red px-4 py-3">
                <h2 className="m-0 font-['Josefin_Sans',sans-serif] text-[22px] font-normal">Detail Transaksi</h2>
                <dl className="m-0 mt-1 grid grid-cols-[1fr_auto] gap-x-8 text-[17px] font-light">
                  <dt>{ticket.ticket_qty} Tiket</dt>
                  <dd className="m-0">{ticket.seats || '-'}</dd>
                  <dt>{ticket.ticket_class}</dt>
                  <dd className="m-0">{rupiah(ticket.ticket_price)} x {ticket.ticket_qty}</dd>
                  <dt>Biaya Layanan</dt>
                  <dd className="m-0">{rupiah(ticket.service_fee)}</dd>
                </dl>
              </section>

              <section className="mt-4 flex items-center justify-between rounded-lg bg-red px-4 py-3">
                <h2 className="m-0 font-['Josefin_Sans',sans-serif] text-[22px] font-normal">Metode Pembayaran</h2>
                <span className="text-[17px] font-light">{ticket.payment_method} ({ticket.status})</span>
              </section>

              <section className="mt-4 flex items-center justify-between rounded-lg bg-red px-4 py-3">
                <span className="font-['Josefin_Sans',sans-serif] text-[22px]">Total Bayar</span>
                <span className="text-[22px] font-bold">{rupiah(ticket.total_amount)}</span>
              </section>

              <Link
                to="/dashboard"
                className="mt-5 inline-flex h-[38px] w-[110px] items-center justify-center rounded-lg bg-yellow text-[18px] text-black no-underline"
              >
                Kembali
              </Link>
            </div>
          </div>
        )}
      </main>
    </Layout>
  );
}
