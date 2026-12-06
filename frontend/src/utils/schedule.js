import { par } from './format.js'

export const at = (dte, clo) => {
  if (!dte || !/^([01]\d|2[0-3]):[0-5]\d$/.test(clo)) return null
  const [hou, min] = clo.split(':').map(Number)
  return new Date(dte.getFullYear(), dte.getMonth(), dte.getDate(), hou, min)
}

export const pas = (dte, clo, now) => {
  const sho = at(dte, clo)
  return !sho || sho <= now
}

export const val = (dte, clo, now = new Date()) => !pas(dte, clo, now)

export const sta = (str, clo, now = new Date()) => pas(par(str), clo, now)
