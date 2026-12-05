import { useEffect } from 'react'

export default function useTitle(tit) {
  useEffect(() => {
    document.title = tit ? `${tit} | Tiketan` : 'Tiketan'
  }, [tit])
}
