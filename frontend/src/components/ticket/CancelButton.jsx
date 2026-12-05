import { useRef, useState } from 'react'
import { api } from '../../services/api.js'

const txt = {
  cancel: {
    lab: 'Batalkan Tiket',
    ask: 'Tiket akan dibatalkan dan kursinya dilepas. Statusnya menjadi batal.',
    go: 'Ya, Batalkan',
  },
  delete: {
    lab: 'Hapus Tiket',
    ask: 'Tiket yang sudah dibatalkan ini akan dihapus dari daftarmu. Tindakan ini tidak bisa dikembalikan.',
    go: 'Ya, Hapus',
  },
}

export default function CancelButton({ id, mode = 'cancel', lab, done, cls = '' }) {
  const dia = useRef(null)
  const [err, setErr] = useState('')
  const [bus, setBus] = useState(false)
  const tex = txt[mode]

  const run = async () => {
    if (bus) return
    setBus(true)
    setErr('')
    try {
      const pth = `/tickets/${encodeURIComponent(id)}`
      if (mode === 'delete') await api(pth, { method: 'DELETE' })
      else await api(pth, { method: 'PATCH', body: { status: 'batal' } })
      dia.current.close()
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
        onClick={() => {
          setErr('')
          setBus(false)
          dia.current.showModal()
        }}
        className={`h-[44px] cursor-pointer rounded-lg bg-[#800000] px-5 py-2 text-[20px] font-light text-white transition hover:brightness-95 ${cls}`}
      >
        {lab || tex.lab}
      </button>
      <dialog
        ref={dia}
        aria-labelledby={`cancel-${mode}-${id}`}
        className="m-auto w-[min(92vw,460px)] rounded-lg bg-blue p-5 text-white backdrop:bg-black/80"
      >
        <h2 id={`cancel-${mode}-${id}`} className="font-josefin text-[26px] leading-tight font-bold">
          {tex.lab}?
        </h2>
        <p className="mt-2 text-[18px] font-light">
          Tiket {id}. {tex.ask}
        </p>
        <p role="alert" className="mt-2 min-h-[24px] text-[17px] text-yellow">
          {err}
        </p>
        <div className="mt-4 flex justify-end gap-3">
          <button
            type="button"
            autoFocus
            onClick={() => dia.current.close()}
            className="h-[44px] cursor-pointer rounded-lg bg-white/10 px-5 text-[20px] font-light hover:bg-white/20"
          >
            Tidak
          </button>
          <button
            type="button"
            onClick={run}
            aria-disabled={bus}
            className="h-[44px] cursor-pointer rounded-lg bg-[#800000] px-5 py-2 text-[20px] font-light text-white transition hover:brightness-95 aria-disabled:cursor-wait aria-disabled:opacity-70"
          >
            {bus ? 'Memproses...' : tex.go}
          </button>
        </div>
      </dialog>
    </>
  )
}
