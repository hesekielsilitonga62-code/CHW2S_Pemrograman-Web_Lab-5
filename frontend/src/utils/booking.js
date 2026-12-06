import { fee } from '../constants/booking.js'

const reg = /^[A-HJ-NP-Z](?:[1-9]|[12]\d|30)$/

export const sea = (que) =>
  [...new Set(que.getAll('seat'))]
    .filter((term) => reg.test(term))
    .sort((a, b) => (a[0] === b[0] ? Number(a.slice(1)) - Number(b.slice(1)) : a[0] < b[0] ? -1 : 1))

export const tot = (qty, price) => (qty > 0 ? price * qty + fee : 0)
