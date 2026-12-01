import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="grid w-full grid-cols-1 items-center gap-6 bg-red px-4 py-10 md:min-h-[239px] md:grid-cols-2 md:gap-0 md:px-0">
      <div className="flex justify-center">
        <Link to="/" className="text-[56px] font-bold leading-none text-yellow">
          TIKETAN
        </Link>
      </div>
      <div className="flex flex-col items-center gap-1 md:items-start">
        <Link to="/about" className="text-[28px] font-bold text-white hover:underline">
          About Us
        </Link>
        <Link to="/contact" className="text-[28px] font-bold text-white hover:underline">
          Contact Us
        </Link>
        <p className="text-[22px] font-light">&copy; Tiketan Kelompok CHW2S 2026</p>
      </div>
    </footer>
  )
}
