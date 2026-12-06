// Label baris kursi: huruf I dan O dilewati supaya tidak mirip angka 1 dan 0.
const LET = 'ABCDEFGHJKLMNPQRSTUVWXYZ'

export const rowLabels = (count) => LET.slice(0, count).split('')

export const seatCodes = (rows, perRow) =>
  rowLabels(rows).flatMap((row) => Array.from({ length: perRow }, (_, i) => `${row}${i + 1}`))

export const cmp = (a, b) => (a[0] === b[0] ? Number(a.slice(1)) - Number(b.slice(1)) : a[0] < b[0] ? -1 : 1)

export const layoutOf = (studio, inactive = []) => ({
  rows: rowLabels(studio.row_count),
  perRow: studio.seats_per_row,
  aisleAfter: studio.aisle_after,
  inactive: [...inactive].sort(cmp),
})
