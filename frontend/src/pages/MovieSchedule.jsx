import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout, { PosterImage } from '../components/Layout';
import { apiFetch, rupiah } from '../api';

export default function MovieSchedule() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch(`/api/movies/${slug}`)
      .then((res) => {
        setMovie(res.movie);
        setShowtimes(res.showtimes);
        if (res.showtimes.length > 0) {
          setSelectedDate(res.showtimes[0].show_date);
        }
      })
      .catch((err) => setError(err.message));
  }, [slug]);

  const dates = [...new Set(showtimes.map((s) => s.show_date))];
  const dayShowtimes = showtimes.filter((s) => s.show_date === selectedDate);

  // Group showtimes by studio_type (Regular, Premiere, IMAX)
  const groupedByClass = dayShowtimes.reduce((acc, s) => {
    if (!acc[s.studio_type]) acc[s.studio_type] = [];
    acc[s.studio_type].push(s);
    return acc;
  }, {});

  const formatDateParts = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return {
      month: dt.toLocaleDateString('en-US', { month: 'short' }),
      day: d,
      weekday: dt.toLocaleDateString('en-US', { weekday: 'short' }),
      long: dt.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    };
  };

  return (
    <Layout>
      <main className="mx-auto w-full max-w-[1063px] px-4 pb-20 pt-10 md:pt-14">
        {error && <p className="rounded-lg bg-red p-4 text-yellow">{error}</p>}
        {movie && (
          <>
            <section className="mx-auto flex max-w-[850px] flex-col gap-6 md:flex-row md:gap-12">
              <div className="w-full md:w-[308px] md:shrink-0">
                <PosterImage src={movie.poster_path} alt={movie.title} className="h-[437px] w-full rounded-lg object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="m-0 font-['Josefin_Sans',sans-serif] text-[44px] font-bold leading-none md:text-[54px]">
                    {movie.title}
                  </h1>
                  <span className="text-[18px] font-light">
                    <span className="text-yellow">&#9733;</span> {movie.rating}
                  </span>
                </div>

                <dl className="m-0 mt-3 text-[18px] font-light leading-8">
                  <div className="grid grid-cols-[110px_20px_1fr]"><dt>Genre</dt><span>:</span><dd className="m-0">{movie.genre_detail}</dd></div>
                  <div className="grid grid-cols-[110px_20px_1fr]"><dt>Producer</dt><span>:</span><dd className="m-0">{movie.producer}</dd></div>
                  <div className="grid grid-cols-[110px_20px_1fr]"><dt>Director</dt><span>:</span><dd className="m-0">{movie.director}</dd></div>
                  <div className="grid grid-cols-[110px_20px_1fr]"><dt>Author</dt><span>:</span><dd className="m-0">{movie.author}</dd></div>
                  <div className="grid grid-cols-[110px_20px_1fr]"><dt>Cast</dt><span>:</span><dd className="m-0">{movie.cast_list}</dd></div>
                </dl>

                <h2 className="m-0 mt-6 font-['Josefin_Sans',sans-serif] text-[26px] font-bold">Synopsis</h2>
                <p className="m-0 mt-1 text-[17px] font-light leading-7 text-white/90">{movie.synopsis}</p>
              </div>
            </section>

            <section className="mt-10">
              <div className="flex flex-wrap justify-center gap-3 md:gap-5">
                {dates.map((d) => {
                  const p = formatDateParts(d);
                  const active = d === selectedDate;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDate(d)}
                      className={`flex h-[100px] w-[100px] cursor-pointer flex-col items-center justify-center rounded-lg border-0 leading-tight transition ${
                        active ? 'bg-yellow text-black' : 'bg-red text-white/60 hover:text-white'
                      }`}
                    >
                      <span className="text-[18px] font-light">{p.month}</span>
                      <span className="text-[30px] font-bold">{p.day}</span>
                      <span className="text-[18px] font-light">{p.weekday}</span>
                    </button>
                  );
                })}
              </div>
              {dates.length === 0 && (
                <p className="mt-6 text-center text-white/70">Belum ada jadwal tayang tersedia untuk film ini.</p>
              )}
            </section>

            {selectedDate && (
              <section className="mt-10 overflow-hidden rounded-lg">
                <div className="flex h-[55px] items-center bg-yellow px-4">
                  <h2 className="m-0 font-['Josefin_Sans',sans-serif] text-[22px] font-bold text-black md:text-[26px]">
                    {formatDateParts(selectedDate).long}
                  </h2>
                </div>
                <div className="space-y-5 bg-red px-4 pb-8 pt-4">
                  {Object.entries(groupedByClass).map(([cls, list]) => (
                    <div key={cls}>
                      <p className="m-0 text-[22px] leading-tight">
                        <span className="font-bold">{cls}</span>
                        <span className="ml-3 font-light">{rupiah(list[0].ticket_price)}</span>
                        <span className="ml-3 text-sm text-white/70">({list[0].venue_name})</span>
                      </p>
                      <div className="mt-2 flex flex-wrap gap-3">
                        {list.map((sh) => (
                          <button
                            key={sh.showtime_id}
                            type="button"
                            onClick={() => navigate(`/seats/${sh.showtime_id}`)}
                            className="h-[40px] cursor-pointer rounded-lg border border-black/60 bg-black/60 px-4 text-[18px] font-light text-white transition hover:border-yellow"
                          >
                            {sh.show_time} · {sh.studio_name}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </Layout>
  );
}
