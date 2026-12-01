import { fee, pri } from '../constants/booking.js'

const reg = /^[A-HJ-L](?:[1-9]|1[0-6])$/

export const sea = (que) =>
  [...new Set(que.getAll('seat'))]
    .filter((term) => reg.test(term))
    .sort((a, b) => (a[0] === b[0] ? Number(a.slice(1)) - Number(b.slice(1)) : a[0] < b[0] ? -1 : 1))

export const tot = (qty) => pri * qty + (qty > 0 ? fee : 0)
