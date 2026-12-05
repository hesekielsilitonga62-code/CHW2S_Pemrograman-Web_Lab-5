export class HttpError extends Error {
  constructor(status, message, extra = {}) {
    super(message)
    this.status = status
    this.extra = extra
  }
}

export const fail = (res, sta, mes, ext = {}) => res.status(sta).json({ error: mes, ...ext })
