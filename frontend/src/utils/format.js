const wee = new Intl.DateTimeFormat('en-US', { weekday: 'long' })
const mon = new Intl.DateTimeFormat('en-US', { month: 'long' })

export const rup = (num) => 'Rp' + num.toLocaleString('id-ID')

export const lon = (dte) => `${wee.format(dte)}, ${dte.getDate()} ${mon.format(dte)} ${dte.getFullYear()}`

export const key = (dte) => `${dte.getFullYear()}-${String(dte.getMonth() + 1).padStart(2, '0')}-${String(dte.getDate()).padStart(2, '0')}`

export const par = (str) => {
  const mat = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || '')
  return mat ? new Date(Number(mat[1]), Number(mat[2]) - 1, Number(mat[3])) : null
}

export const stu = { pending: 'Menunggu pembayaran', selesai: 'Selesai', batal: 'Dibatalkan' }
