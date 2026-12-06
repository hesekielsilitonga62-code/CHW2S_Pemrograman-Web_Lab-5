import { HttpError } from './http.js'

export const str = (val, label, min, max) => {
  const out = String(val ?? '').trim()
  if (out.length < min || out.length > max) {
    throw new HttpError(400, min ? `${label} harus ${min} sampai ${max} karakter.` : `${label} maksimal ${max} karakter.`)
  }
  return out
}

export const int = (val, label, min, max) => {
  const num = Number(val)
  if (val === '' || val == null || !Number.isInteger(num) || num < min || num > max) {
    throw new HttpError(400, `${label} harus bilangan bulat ${min} sampai ${max}.`)
  }
  return num
}

export const url = (val, label, max = 255) => {
  const out = String(val ?? '').trim()
  if (!out) return ''
  if (out.length > max || !/^https?:\/\/\S+$/i.test(out)) throw new HttpError(400, `${label} harus berupa URL http(s) yang valid.`)
  return out
}

export const poster = (val) => {
  const out = String(val ?? '').trim()
  if (!out) return ''
  if (/^https?:\/\/\S+$/i.test(out) && out.length <= 500) return out
  if (/^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(out) && out.length <= 900_000) return out
  throw new HttpError(400, 'Thumbnail harus berupa URL gambar atau file PNG/JPG/WEBP (maks. sekitar 600 KB).')
}
