import { useState } from 'react'
import useTitle from '../hooks/useTitle.js'

const inp =
  'w-full rounded-lg bg-[#e9e9e9] px-4 text-[19px] text-black outline-none placeholder:text-black/60 focus:ring-2 focus:ring-yellow'

export default function ContactUs() {
  useTitle('Contact Us')
  const [sta, setSta] = useState('')

  const sub = (eve) => {
    eve.preventDefault()
    const dat = new FormData(eve.currentTarget)
    const sub = encodeURIComponent(`Pesan dari ${dat.get('name')}`)
    const bod = encodeURIComponent(`${dat.get('message')}\n\nDari: ${dat.get('name')} (${dat.get('email')})`)
    window.location.href = `mailto:chw2s@gmail.com?subject=${sub}&body=${bod}`
    setSta('Aplikasi email kamu akan terbuka. Kirim emailnya dari sana untuk menyelesaikan pesan.')
  }

  return (
    <main className="mx-auto w-full max-w-[1000px] px-4 py-12 md:py-[60px]">
      <h1 className="text-center font-josefin text-[48px] leading-none font-bold md:text-[56px]">Contact Us</h1>
      <p className="mt-3 text-center text-[20px] font-light text-white/80">
        Ada pertanyaan atau kendala? Tim Tiketan siap membantu.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
        <section>
          <h2 className="font-josefin text-[28px] font-bold text-yellow">Hubungi Kami</h2>
          <ul className="mt-4 flex flex-col gap-4 text-[19px] font-light">
            <li className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="h-[26px] w-[26px] shrink-0 fill-yellow" aria-hidden="true">
                <path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 7.2L4.5 7v.2L12 12.4 19.5 7.2V7L12 12.2Z" />
              </svg>
              <a href="mailto:chw2s@gmail.com" className="text-white hover:underline">
                chw2s@gmail.com
              </a>
            </li>
            <li className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="h-[26px] w-[26px] shrink-0 fill-yellow" aria-hidden="true">
                <path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.5.55 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.2.2 2.4.55 3.5a1 1 0 0 1-.25 1Z" />
              </svg>
              <span>+62 8xx-xxxx-xxxx (Telepon / WhatsApp)</span>
            </li>
            <li className="flex items-start gap-3">
              <svg viewBox="0 0 24 24" className="h-[26px] w-[26px] shrink-0 fill-yellow" aria-hidden="true">
                <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
              </svg>
              <span>Alamat kantor: isi alamat di sini</span>
            </li>
          </ul>

          <h2 className="mt-8 font-josefin text-[28px] font-bold text-yellow">Jam Layanan</h2>
          <p className="mt-2 text-[19px] font-light">Setiap hari, 09.00 &ndash; 21.00 WIB</p>
        </section>

        <section className="rounded-lg bg-red px-5 py-6">
          <h2 className="font-josefin text-[28px] font-bold">Kirim Pesan</h2>
          <form onSubmit={sub} className="mt-4 flex flex-col gap-3">
            <label htmlFor="c-name" className="sr-only">
              Nama
            </label>
            <input
              id="c-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder="Nama"
              className={`h-[44px] ${inp}`}
            />
            <label htmlFor="c-email" className="sr-only">
              Email
            </label>
            <input
              id="c-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="Email"
              className={`h-[44px] ${inp}`}
            />
            <label htmlFor="c-message" className="sr-only">
              Pesan
            </label>
            <textarea
              id="c-message"
              name="message"
              rows="5"
              required
              placeholder="Tulis pesanmu di sini"
              className={`py-2 ${inp}`}
            />
            <button
              type="submit"
              className="h-[44px] w-[180px] cursor-pointer self-start rounded-lg bg-yellow text-[20px] text-black transition hover:brightness-95"
            >
              Buka Email
            </button>
            <p className="min-h-[24px] text-[17px] font-light text-yellow" role="status">
              {sta}
            </p>
          </form>
        </section>
      </div>
    </main>
  )
}
