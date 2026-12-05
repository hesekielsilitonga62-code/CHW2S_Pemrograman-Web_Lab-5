import { useState } from 'react'
import { api } from '../../services/api.js'

export default function FinishButton({ id, done, cls = '' }) {
  const [err, setErr] = useState('')
  const [bus, setBus] = useState(false)

  const run = async () => {
    if (bus) return
    setBus(true)
    setErr('')
    try {
      await api(`/tickets/${encodeURIComponent(id)}`, { method: 'PATCH', body: { status: 'selesai' } })
      done()
    } catch (exc) {
      setErr(exc.message)
      setBus(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={run}
        aria-disabled={bus}
        className={`h-[44px] cursor-pointer rounded-lg bg-yellow px-6 text-[20px] font-light text-black transition hover:brightness-95 aria-disabled:cursor-wait aria-disabled:opacity-70 ${cls}`}
      >
        {bus ? 'Memproses...' : 'Selesai'}
      </button>
      {err && (
        <p role="alert" className="mt-2 w-full text-[17px] font-light text-yellow">
          {err}
        </p>
      )}
    </>
  )
}
