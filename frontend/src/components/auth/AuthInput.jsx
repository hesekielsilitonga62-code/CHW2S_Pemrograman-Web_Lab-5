const cls =
  'h-[44px] w-full rounded-lg bg-[#e9e9e9] px-4 text-[21px] text-black outline-none placeholder:text-black focus:ring-2 focus:ring-yellow'

export default function AuthInput({ id, lab, cls: ext = '', ...res }) {
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {lab}
      </label>
      <input id={id} name={id} className={`${cls} ${ext}`} {...res} />
    </>
  )
}
