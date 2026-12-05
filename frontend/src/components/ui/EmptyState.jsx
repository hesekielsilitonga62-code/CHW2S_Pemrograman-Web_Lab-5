import ButtonLink from './ButtonLink.jsx'

export default function EmptyState({ mes, act, to = '/' }) {
  return (
    <div className="mt-10 flex flex-col items-center gap-6 text-center">
      <p className="max-w-[420px] text-[20px] font-light text-white/80">{mes}</p>
      <ButtonLink to={to}>{act}</ButtonLink>
    </div>
  )
}
