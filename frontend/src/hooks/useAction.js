import { useState } from 'react'

// Membungkus aksi tulis (simpan / hapus) dengan status loading, pesan error, dan pesan sukses.
export default function useAction() {
  const [bus, setBus] = useState(false)
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')

  const run = async (fun, msg = '') => {
    if (bus) return false
    setBus(true)
    setErr('')
    setOk('')
    try {
      const out = await fun()
      if (msg) setOk(msg)
      return out ?? true
    } catch (exc) {
      setErr(exc.message)
      return false
    } finally {
      setBus(false)
    }
  }

  const reset = () => {
    setErr('')
    setOk('')
  }

  return { bus, err, ok, run, reset }
}
