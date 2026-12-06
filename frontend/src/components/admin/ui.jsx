export const inp =
  'h-[44px] w-full rounded-lg border border-white/20 bg-white/10 px-3 text-[18px] font-light text-white outline-none [color-scheme:dark] placeholder:text-white/40 focus:border-yellow'

export const area =
  'min-h-[110px] w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-[18px] font-light text-white outline-none placeholder:text-white/40 focus:border-yellow'

export const btn =
  'inline-flex h-[44px] cursor-pointer items-center justify-center rounded-lg bg-yellow px-5 text-[18px] font-light text-black transition hover:brightness-95 disabled:cursor-wait disabled:opacity-60'

export const sec =
  'inline-flex h-[44px] cursor-pointer items-center justify-center rounded-lg bg-white/10 px-5 text-[18px] font-light text-white transition hover:bg-white/20 disabled:cursor-wait disabled:opacity-60'

export const dan =
  'inline-flex h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#a61b1b] px-5 text-[18px] font-light text-white transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60'

export const sml = 'h-[36px] px-3 text-[16px]'

export function Field({ label, hint, cls = '', children }) {
  return (
    <label className={`flex flex-col gap-1 text-[16px] font-light ${cls}`}>
      <span className="text-white/80">{label}</span>
      {children}
      {hint && <span className="text-[14px] text-white/50">{hint}</span>}
    </label>
  )
}

export function Flash({ err, ok }) {
  if (!err && !ok) return null
  return (
    <p role={err ? 'alert' : 'status'} className={`mt-3 text-[17px] font-light ${err ? 'text-yellow' : 'text-green-300'}`}>
      {err || ok}
    </p>
  )
}

export function Card({ title, children, cls = '' }) {
  return (
    <section className={`rounded-xl bg-red p-4 md:p-5 ${cls}`}>
      {title && <h2 className="mb-3 font-josefin text-[26px] leading-tight font-bold">{title}</h2>}
      {children}
    </section>
  )
}

export const badge = {
  pending: 'bg-yellow/20 text-yellow',
  selesai: 'bg-green-500/20 text-green-300',
  batal: 'bg-white/10 text-white/60',
}
