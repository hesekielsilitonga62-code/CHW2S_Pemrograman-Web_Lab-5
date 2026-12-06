import { useState } from 'react'
import EyeIcon from '../ui/mataLogin.jsx'

const cls =
  'h-[44px] w-full rounded-lg bg-[#e9e9e9] px-4 text-[21px] text-black outline-none placeholder:text-black focus:ring-2 focus:ring-yellow [&::-ms-clear]:hidden [&::-ms-reveal]:hidden'

export default function AuthInput({ id, lab, type = 'text', cls: ext = '', ...res }) {
  const [sho, setSho] = useState(false)
  const pas = type === 'password'

  return (
    <>
      <label htmlFor={id} className="sr-only">
        {lab}
      </label>
      <div className={`relative ${ext}`}>
        <input id={id} name={id} type={pas && sho ? 'text' : type} className={`${cls} ${pas ? 'pr-12' : ''}`} {...res} />
        {pas && (
          <button
            type="button"
            onClick={() => setSho(!sho)}
            aria-label={sho ? 'Sembunyikan password' : 'Tampilkan password'}
            aria-pressed={sho}
            className="absolute inset-y-0 right-0 flex w-[44px] cursor-pointer items-center justify-center rounded-r-lg text-black/70 hover:text-black focus-visible:outline-black"
          >
            <EyeIcon off={sho} />
          </button>
        )}
      </div>
    </>
  )
}