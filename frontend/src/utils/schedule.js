import { par } from './format.js'
import { day, tim } from '../constants/booking.js'

export const pas = (dte, clo, now) => {
  const [hou, min] = clo.split(':').map(Number)
  return new Date(dte.getFullYear(), dte.getMonth(), dte.getDate(), hou, min) <= now
}

export const val = (dte, clo, now = new Date()) => {
  if (!dte || !tim.includes(clo)) return false
  const sta = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const gap = Math.round((dte - sta) / 86400000)
  return gap >= 0 && gap < day && !pas(dte, clo, now)
}

export const sta = (str, clo, now = new Date()) => {
  const dte = par(str)
  if (!dte || !/^\d{2}:\d{2}$/.test(clo)) return true
  const [hou, min] = clo.split(':').map(Number)
  return new Date(dte.getFullYear(), dte.getMonth(), dte.getDate(), hou, min) <= now
}
