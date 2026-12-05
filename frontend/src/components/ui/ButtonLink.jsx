import { Link } from 'react-router-dom'

export default function ButtonLink({ to, children, cls = '' }) {
  return (
    <Link
      to={to}
      className={`flex h-[44px] w-[180px] items-center justify-center rounded-lg bg-yellow text-[20px] font-light text-black transition hover:brightness-95 ${cls}`}
    >
      {children}
    </Link>
  )
}
