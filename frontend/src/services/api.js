const bas = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const kun = 'tiketan_token'

export const tok = {
  get: () => localStorage.getItem(kun) || sessionStorage.getItem(kun),
  del: () => {
    localStorage.removeItem(kun)
    sessionStorage.removeItem(kun)
  },
  set: (val, rem = true) => {
    tok.del()
    ;(rem ? localStorage : sessionStorage).setItem(kun, val)
  },
}

export const api = async (pth, opt = {}) => {
  let res
  try {
    res = await fetch(`${bas}${pth}`, {
      method: opt.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(tok.get() ? { Authorization: `Bearer ${tok.get()}` } : {}),
      },
      body: opt.body ? JSON.stringify(opt.body) : undefined,
    })
  } catch {
    throw new Error('Tidak bisa terhubung ke server. Pastikan backend sudah jalan.')
  }
  const dat = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(dat.error || 'Terjadi kesalahan.'), { status: res.status, taken: dat.taken })
  return dat
}
