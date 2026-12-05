import { day, tim } from '../constants.js'

export const par = (str) => {
  const mat = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str)
  if (!mat) return null
  const yea = Number(mat[1])
  const mon = Number(mat[2]) - 1
  const dat = Number(mat[3])
  const dte = new Date(yea, mon, dat)
  return dte.getFullYear() === yea && dte.getMonth() === mon && dte.getDate() === dat ? dte : null
}

export const val = (str, clo, now = new Date()) => {
  const dte = par(str)
  if (!dte || !tim.includes(clo)) return false
  const [hou, min] = clo.split(':').map(Number)
  const sta = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const gap = Math.round((dte - sta) / 86400000)
  const sho = new Date(dte.getFullYear(), dte.getMonth(), dte.getDate(), hou, min)
  return gap >= 0 && gap < day && sho > now
}

export const sta = (str, clo, now = new Date()) => {
  const dte = par(str)
  if (!dte || !/^\d{2}:\d{2}$/.test(clo)) return true
  const [hou, min] = clo.split(':').map(Number)
  return new Date(dte.getFullYear(), dte.getMonth(), dte.getDate(), hou, min) <= now
}
