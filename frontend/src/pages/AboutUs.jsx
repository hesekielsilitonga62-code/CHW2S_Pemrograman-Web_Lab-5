import useTitle from '../hooks/useTitle.js'

export default function AboutUs() {
  useTitle('About Us')
  return (
    <main className="mx-auto w-full max-w-[1000px] px-4 py-12 md:py-[60px]">
      <h1 className="text-center font-josefin text-[48px] leading-none font-bold md:text-[56px]">About Us</h1>

      <section className="mx-auto mt-8 max-w-[760px] text-center">
        <p className="text-[20px] leading-relaxed font-light">
          Tiketan adalah website pemesanan tiket bioskop online. Pengguna bisa melihat daftar film, memilih jadwal dan
          kursi, membayar, lalu menerima e-ticket, tanpa perlu datang ke loket dan mengantre.
        </p>
        <p className="mt-5 text-[20px] leading-relaxed font-light">
          Website ini dibuat oleh Kelompok CHW2S sebagai proyek mata kuliah Pemrograman Web.
        </p>
      </section>
    </main>
  )
}
