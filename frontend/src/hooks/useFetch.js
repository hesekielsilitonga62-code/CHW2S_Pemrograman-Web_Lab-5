import { useEffect, useState } from 'react'
import { api } from '../services/api.js'

export default function useFetch(pth) {
  const [dat, setDat] = useState(null)
  const [err, setErr] = useState('')
  const [sta, setSta] = useState(0)
  const [bus, setBus] = useState(Boolean(pth))
  const [tri, setTri] = useState(0)

  useEffect(() => {
    if (!pth) return
    let liv = true
    setBus(true)
    setErr('')
    setSta(0)
    api(pth)
      .then((out) => liv && setDat(out))
      .catch((exc) => {
        if (!liv) return
        setErr(exc.message)
        setSta(exc.status || 0)
      })
      .finally(() => liv && setBus(false))
    return () => {
      liv = false
    }
  }, [pth, tri])

  return { dat, err, sta, bus, retry: () => setTri((term) => term + 1) }
}
