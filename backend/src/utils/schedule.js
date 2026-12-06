export const par = (str) => {
  const mat = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str)
  if (!mat) return null
  const yea = Number(mat[1])
  const mon = Number(mat[2]) - 1
  const dat = Number(mat[3])
  const dte = new Date(yea, mon, dat)
  return dte.getFullYear() === yea && dte.getMonth() === mon && dte.getDate() === dat ? dte : null
}

export const clk = (str) => /^([01]\d|2[0-3]):[0-5]\d$/.test(str)

export const key = (dte = new Date()) =>
  `${dte.getFullYear()}-${String(dte.getMonth() + 1).padStart(2, '0')}-${String(dte.getDate()).padStart(2, '0')}`

export const mins = (clo) => {
  const [hou, min] = clo.split(':').map(Number)
  return hou * 60 + min
}

export const at = (str, clo) => {
  const dte = par(str)
  if (!dte || !clk(clo)) return null
  const [hou, min] = clo.split(':').map(Number)
  return new Date(dte.getFullYear(), dte.getMonth(), dte.getDate(), hou, min)
}

// Jadwal sudah mulai / lewat (atau tidak valid).
export const sta = (str, clo, now = new Date()) => {
  const sho = at(str, clo)
  return !sho || sho <= now
}

// Jadwal valid untuk dipesan: tanggal dan jam benar, dan belum mulai.
export const val = (str, clo, now = new Date()) => {
  const sho = at(str, clo)
  return Boolean(sho && sho > now)
}
