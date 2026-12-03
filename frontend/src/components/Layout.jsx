import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export function PosterImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  const resolved = src?.startsWith('/') ? src : `/${src || ''}`;

  if (failed || !src) {
    return (
      <div className={`flex items-center justify-center bg-red/40 text-center text-sm text-white/70 p-4 ${className}`}>
        {alt}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function Layout({ children, search = '', onSearch }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState(search);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(query);
    else navigate(`/?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-blue text-white">
      <header className="flex h-[87px] w-full items-center gap-4 bg-red px-4 md:px-14">
        <Link to="/" className="text-[32px] font-bold leading-none text-yellow no-underline md:text-[43px]">
          TIKETAN
        </Link>

        <form
          onSubmit={handleSubmit}
          className="mx-auto flex h-[44px] w-full max-w-[688px] items-center gap-3 rounded-2xl bg-white/10 px-3 [box-shadow:0px_6px_15px_0px_rgba(0,0,0,0.25)]"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 stroke-yellow fill-none" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={onSearch ? search : query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (onSearch) onSearch(e.target.value);
            }}
            placeholder="Search movie here"
            className="w-full border-0 bg-transparent text-[19px] font-light text-yellow outline-none placeholder:text-yellow/80"
          />
        </form>

        <nav className="flex items-center gap-6 md:gap-8">
          <Link to="/dashboard" title="My Tickets" className="text-yellow no-underline hover:opacity-80">
            <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current">
              <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V6z" />
            </svg>
          </Link>
          <Link to={user ? '/profile' : '/login'} title={user ? user.full_name : 'Login'} className="text-yellow no-underline hover:opacity-80">
            <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
            </svg>
          </Link>
        </nav>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="grid w-full grid-cols-1 items-center gap-6 bg-red px-4 py-10 md:min-h-[200px] md:grid-cols-2 md:gap-0 md:px-0">
        <div className="flex justify-center">
          <Link to="/" className="text-[56px] font-bold leading-none text-yellow no-underline">
            TIKETAN
          </Link>
        </div>
        <div className="flex flex-col items-center gap-1 md:items-start">
          <Link to="/about" className="text-[24px] font-bold text-white no-underline hover:underline">
            About Us
          </Link>
          <Link to="/contact" className="text-[24px] font-bold text-white no-underline hover:underline">
            Contact Us
          </Link>
          <p className="m-0 text-[18px] font-light">&copy; Tiketan Kelompok CHW2S 2026</p>
        </div>
      </footer>
    </div>
  );
}
