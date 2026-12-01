import { useLocation, useNavigate } from 'react-router-dom'
import arr from '../../assets/images/icons/arrow-left.svg'

export default function BackButton() {
  const nav = useNavigate()
  const loc = useLocation()

  const bac = () => {
    if (loc.key === 'default') nav('/')
    else nav(-1)
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-6 md:px-[74px]">
      <button
        type="button"
        onClick={bac}
        className="inline-flex h-[44px] cursor-pointer items-center gap-1 rounded-lg bg-white/10 pr-4 pl-2 text-[20px] font-light text-white transition hover:bg-white/20"
      >
        <img src={arr} alt="" className="h-[28px] w-[28px]" />
        <span className="pt-[5px]">Kembali</span>
      </button>
    </div>
  )
}
