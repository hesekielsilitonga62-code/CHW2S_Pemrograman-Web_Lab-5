import ButtonLink from '../components/ui/ButtonLink.jsx'
import useTitle from '../hooks/useTitle.js'

export default function NotFound({ mes = 'Halaman tidak ditemukan' }) {
  useTitle(mes)

  return (
    <main className="mx-auto flex w-full max-w-[1000px] flex-col items-center px-4 py-20 text-center">
      <h1 className="font-josefin text-[40px] leading-none font-bold md:text-[56px]">{mes}</h1>
      <ButtonLink to="/" cls="mt-8">
        Ke Beranda
      </ButtonLink>
    </main>
  )
}
